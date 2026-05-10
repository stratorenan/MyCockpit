#!/usr/bin/env python3
"""Validate the plan-my-day JSON output against the expected schema.

Table of Contents:
  - validate()     — Main validation logic (checks structure, fields, anti-patterns)
  - main           — CLI entry point

Usage:
    python3 scripts/validate_output.py data/hello.json

Checks:
  - File exists and is valid JSON
  - Has required top-level fields: fetchedAt, data
  - data.today has: date, dayOfWeek, greeting, suggestedFlow, priorityRanking
  - data.restOfWeek is an array
  - priorityRanking items have workItemId, priority, reason (NO raw data duplication)
  - suggestedFlow items have startTime, endTime, activity, type, reason
  - No duplicated raw data fields (title, state, webUrl in priorities = ERROR)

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

    # today
    if "today" not in d:
        errors.append("Missing data.today")
    else:
        today = d["today"]
        for field in ("date", "dayOfWeek", "greeting", "agentAnalysis", "schedule", "suggestedFlow", "priorityRanking"):
            if field not in today:
                errors.append(f"Missing data.today.{field}")

        if "schedule" in today:
            for i, item in enumerate(today["schedule"]):
                for req in ("startTime", "endTime", "title", "status", "isConflict", "isRecommended"):
                    if req not in item:
                        errors.append(f"schedule[{i}] missing '{req}'")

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
                # Check for duplicated raw data
                for field in DISALLOWED_PRIORITY_FIELDS:
                    if field in item:
                        errors.append(f"priorityRanking[{i}] contains duplicated raw data field '{field}' — use workItemId reference instead")

        if "conflicts" in today:
            for i, item in enumerate(today["conflicts"]):
                for req in ("startTime", "endTime", "meetingTitles", "recommendation", "reason"):
                    if req not in item:
                        errors.append(f"conflicts[{i}] missing '{req}'")

    # week (full Mon-Fri)
    if "week" not in d:
        errors.append("Missing data.week — must be full Mon-Fri array (use 'week' not 'restOfWeek')")
    elif not isinstance(d["week"], list):
        errors.append("data.week must be an array")
    elif len(d["week"]) < 5:
        errors.append(f"data.week has {len(d['week'])} entries — expected 5 (Mon-Fri)")

    if errors:
        for e in errors:
            print(f"✗ {e}")
        return 1

    flow_count = len(d.get("today", {}).get("suggestedFlow", []))
    priority_count = len(d.get("today", {}).get("priorityRanking", []))
    schedule_count = len(d.get("today", {}).get("schedule", []))
    week_count = len(d.get("week", []))
    print(f"✓ Valid plan: {schedule_count} meetings, {flow_count} flow blocks, {priority_count} priorities, {week_count} week days")
    print(f"✓ No raw data duplication detected")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: validate_output.py <json-path>", file=sys.stderr)
        sys.exit(1)
    sys.exit(validate(sys.argv[1]))
