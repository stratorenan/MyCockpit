#!/usr/bin/env python3
"""Validate the plan-my-day JSON output against the expected schema.

Usage:
    python3 scripts/validate_output.py data/hello.json [data/ado.json]

Exit code 0 = valid, 1 = invalid.
"""

import json
import os
import sys
from datetime import datetime, date, timedelta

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

    for field in ("fetchedAt", "data"):
        if field not in data:
            errors.append(f"Missing top-level field: {field}")

    if "data" not in data:
        for e in errors:
            print(f"✗ {e}")
        return 1

    d = data["data"]

    for field in ("userName", "adoBaseUrl"):
        if field not in d:
            errors.append(f"Missing data.{field}")

    if "today" not in d:
        errors.append("Missing data.today")
    else:
        today = d["today"]
        for field in ("date", "dayOfWeek", "greeting", "suggestedFlow", "priorityRanking",
                      "salutation", "agentAnalysis", "focusReason", "flowRecommendationReason",
                      "meetingRecommendations", "emailActions", "stateChanges"):
            if field not in today:
                errors.append(f"Missing data.today.{field}")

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
                        errors.append(f"priorityRanking[{i}] contains duplicated raw data field '{field}'")

        if "conflicts" in today:
            for i, item in enumerate(today["conflicts"]):
                for req in ("startTime", "endTime", "meetingTitles", "recommendation", "reason"):
                    if req not in item:
                        errors.append(f"conflicts[{i}] missing '{req}'")

    if "week" not in d:
        errors.append("Missing data.week")
    elif not isinstance(d["week"], list):
        errors.append("data.week must be an array")

    # Date accuracy validation
    DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

    if "today" in d:
        today = d["today"]
        if "date" in today and "dayOfWeek" in today:
            try:
                today_date = datetime.strptime(today["date"], "%Y-%m-%d").date()
                expected_day = DAY_NAMES[today_date.weekday()]
                if today["dayOfWeek"] != expected_day:
                    errors.append(
                        f"Date mismatch: today.date={today['date']} is a {expected_day}, "
                        f"but today.dayOfWeek says '{today['dayOfWeek']}'"
                    )
            except ValueError:
                errors.append(f"Invalid date format in today.date: {today['date']}")

    if "week" in d and isinstance(d["week"], list):
        for i, day in enumerate(d["week"]):
            if "date" in day and "dayOfWeek" in day:
                try:
                    day_date = datetime.strptime(day["date"], "%Y-%m-%d").date()
                    expected_day = DAY_NAMES[day_date.weekday()]
                    if day["dayOfWeek"] != expected_day:
                        errors.append(
                            f"Date mismatch: week[{i}].date={day['date']} is a {expected_day}, "
                            f"but dayOfWeek says '{day['dayOfWeek']}'"
                        )
                except ValueError:
                    errors.append(f"Invalid date format in week[{i}].date: {day['date']}")

    if errors:
        for e in errors:
            print(f"✗ {e}")
        return 1

    flow_count = len(d.get("today", {}).get("suggestedFlow", []))
    priority_count = len(d.get("today", {}).get("priorityRanking", []))
    week_count = len(d.get("week", []))
    print(f"✓ Valid plan: {flow_count} flow blocks, {priority_count} priorities, {week_count} week days")
    print(f"✓ No raw data duplication detected")
    print(f"✓ All dates and day-of-week labels verified correct")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: validate_output.py <hello-json> [ado-json]", file=sys.stderr)
        sys.exit(1)

    exit_code = validate(sys.argv[1])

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
                    print(f"✗ {len(missing)} work item(s) missing")
                    exit_code = 1
                else:
                    print(f"✓ All {len(hello_ids - {None})} referenced work items found in ado.json")
            except (json.JSONDecodeError, KeyError) as e:
                print(f"✗ Error cross-referencing: {e}")
                exit_code = 1

    sys.exit(exit_code)
