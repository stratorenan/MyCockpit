#!/usr/bin/env python3
"""Validate the plan-my-day JSON output against the expected schema.

Usage:
    python3 scripts/validate_output.py data/hello.json [data/ado.json]

Checks:
  - File exists and is valid JSON
  - Has required top-level fields: fetchedAt, data
  - data has: userName, adoBaseUrl
  - data.today has: date, dayOfWeek, greeting, agentAnalysis, flowRecommendationReason,
    schedule, suggestedFlow, priorityRanking
  - data.week is a full Mon-Fri array (5 entries)
  - schedule entries have isRecommended, isConflict booleans
  - No duplicated raw data fields in priorities

Exit code 0 = valid, 1 = invalid.
"""

import json
import os
import sys


DISALLOWED_PRIORITY_FIELDS = {"title", "state", "type", "webUrl", "dueDate", "iterationPath", "assignedTo"}


def validate(path):
    errors = []

    if not os.path.isfile(path):
        print(f"✗ File not found: {path}")
        return 1

    try:
        with open(path) as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        print(f"✗ Invalid JSON: {e}")
        return 1

    # Top-level
    for field in ("fetchedAt", "data"):
        if field not in data:
            errors.append(f"Missing top-level field: {field}")

    if "data" not in data:
        for e in errors:
            print(f"✗ {e}")
        return 1

    d = data["data"]

    # Required data-level fields
    for field in ("userName", "adoBaseUrl"):
        if field not in d:
            errors.append(f"Missing data.{field}")

    # today
    if "today" not in d:
        errors.append("Missing data.today")
    else:
        today = d["today"]
        for field in ("date", "dayOfWeek", "greeting", "agentAnalysis", "flowRecommendationReason", "schedule", "suggestedFlow", "priorityRanking"):
            if field not in today:
                errors.append(f"Missing data.today.{field}")

        if "schedule" in today:
            for i, item in enumerate(today["schedule"]):
                for req in ("startTime", "endTime", "title", "status", "isConflict", "isRecommended"):
                    if req not in item:
                        errors.append(f"schedule[{i}] missing '{req}'")
                if item.get("isConflict") and "conflictReason" not in item:
                    errors.append(f"schedule[{i}] has isConflict=true but missing 'conflictReason'")
                if item.get("isRecommended") and "recommendationReason" not in item:
                    errors.append(f"schedule[{i}] has isRecommended=true but missing 'recommendationReason'")

        if "suggestedFlow" in today:
            for i, item in enumerate(today["suggestedFlow"]):
                for req in ("startTime", "endTime", "activity", "type", "reason"):
                    if req not in item:
                        errors.append(f"suggestedFlow[{i}] missing '{req}'")

        if "priorityRanking" in today:
            for i, item in enumerate(today["priorityRanking"]):
                for req in ("workItemId", "priority", "reason"):
                    if req not in item:
                        errors.append(f"priorityRanking[{i}] missing '{req}'")
                for field in DISALLOWED_PRIORITY_FIELDS:
                    if field in item:
                        errors.append(f"priorityRanking[{i}] contains duplicated raw data field '{field}' — use workItemId reference instead")

        if "conflicts" in today:
            for i, item in enumerate(today["conflicts"]):
                for req in ("startTime", "endTime", "meetingTitles", "recommendation", "reason"):
                    if req not in item:
                        errors.append(f"conflicts[{i}] missing '{req}'")

        if "emailActions" in today:
            for i, item in enumerate(today["emailActions"]):
                for req in ("subject", "action", "urgency", "reason"):
                    if req not in item:
                        errors.append(f"emailActions[{i}] missing '{req}'")

    # week (full Mon-Fri)
    if "week" not in d:
        errors.append("Missing data.week — must be full Mon-Fri array (use 'week' not 'restOfWeek')")
    elif not isinstance(d["week"], list):
        errors.append("data.week must be an array")
    elif len(d["week"]) < 5:
        errors.append(f"data.week has {len(d['week'])} entries — expected 5 (Mon-Fri)")
    else:
        for i, item in enumerate(d["week"]):
            for req in ("date", "dayOfWeek", "meetingCount", "meetingHours", "focus"):
                if req not in item:
                    errors.append(f"week[{i}] missing '{req}'")

    if errors:
        for e in errors:
            print(f"✗ {e}")
        return 1

    schedule_count = len(d.get("today", {}).get("schedule", []))
    flow_count = len(d.get("today", {}).get("suggestedFlow", []))
    priority_count = len(d.get("today", {}).get("priorityRanking", []))
    week_count = len(d.get("week", []))
    print(f"✓ Valid plan: {schedule_count} meetings, {flow_count} flow blocks, {priority_count} priorities, {week_count} week days")
    print(f"✓ userName: {d.get('userName')} | adoBaseUrl: {d.get('adoBaseUrl')}")
    print(f"✓ No raw data duplication detected")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: validate_output.py <hello-json> [ado-json]", file=sys.stderr)
        sys.exit(1)

    exit_code = validate(sys.argv[1])

    # Cross-reference check
    if exit_code == 0 and len(sys.argv) >= 3:
        ado_path = sys.argv[2]
        if os.path.isfile(ado_path):
            try:
                with open(sys.argv[1]) as f:
                    hello = json.load(f)
                with open(ado_path) as f:
                    ado = json.load(f)

                ado_ids = {wi["id"] for wi in ado.get("data", {}).get("workItems", [])}
                hello_ids = set()

                for item in hello.get("data", {}).get("today", {}).get("priorityRanking", []):
                    hello_ids.add(item.get("workItemId"))
                for block in hello.get("data", {}).get("today", {}).get("suggestedFlow", []):
                    if "relatedWorkItemId" in block:
                        hello_ids.add(block["relatedWorkItemId"])

                missing = hello_ids - ado_ids - {None}
                if missing:
                    for mid in sorted(missing):
                        print(f"✗ Work item #{mid} referenced in hello.json but missing from ado.json")
                    print(f"✗ {len(missing)} work item(s) missing — the skill must fetch ALL referenced items into ado.json")
                    exit_code = 1
                else:
                    print(f"✓ All {len(hello_ids - {None})} referenced work items found in ado.json")
            except (json.JSONDecodeError, KeyError) as e:
                print(f"✗ Error cross-referencing: {e}")
                exit_code = 1
        else:
            print(f"⚠ ado.json not found at {ado_path} — skipping cross-reference check")

    sys.exit(exit_code)
