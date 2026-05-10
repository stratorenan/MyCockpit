#!/usr/bin/env python3
"""Validate the plan-my-day JSON output against the expected schema.

Usage:
    python3 scripts/validate_output.py data/hello.json

Checks:
  - File exists and is valid JSON
  - Has required top-level fields: fetchedAt, data
  - data.today has: date, dayOfWeek, schedule, priorities, suggestedFlow
  - data.restOfWeek is an array
  - All schedule items have startTime, endTime, title, type
  - All priority items have id, title, state, priority

Exit code 0 = valid, 1 = invalid.
"""

import json
import os
import sys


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
        for field in ("date", "dayOfWeek", "schedule", "priorities", "suggestedFlow"):
            if field not in today:
                errors.append(f"Missing data.today.{field}")

        if "schedule" in today:
            for i, item in enumerate(today["schedule"]):
                for req in ("startTime", "endTime", "title", "type"):
                    if req not in item:
                        errors.append(f"schedule[{i}] missing '{req}'")

        if "priorities" in today:
            for i, item in enumerate(today["priorities"]):
                for req in ("id", "title", "state", "priority"):
                    if req not in item:
                        errors.append(f"priorities[{i}] missing '{req}'")

    # restOfWeek
    if "restOfWeek" not in d:
        errors.append("Missing data.restOfWeek")
    elif not isinstance(d["restOfWeek"], list):
        errors.append("data.restOfWeek must be an array")

    if errors:
        for e in errors:
            print(f"✗ {e}")
        return 1

    schedule_count = len(d.get("today", {}).get("schedule", []))
    priority_count = len(d.get("today", {}).get("priorities", []))
    week_count = len(d.get("restOfWeek", []))
    print(f"✓ Valid plan: {schedule_count} schedule items, {priority_count} priorities, {week_count} remaining days")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: validate_output.py <json-path>", file=sys.stderr)
        sys.exit(1)
    sys.exit(validate(sys.argv[1]))
