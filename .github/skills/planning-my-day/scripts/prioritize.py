#!/usr/bin/env python3
"""Prioritize ADO work items and detect calendar conflicts.

Table of Contents:
  - parse_time()           — Parse HH:MM to minutes
  - detect_conflicts()     — Find overlapping meetings
  - find_deep_work_blocks() — Find 1h+ gaps between meetings
  - prioritize_items()     — Rank work items P0-P3
  - main()                 — CLI entry point

Usage:
    python3 scripts/prioritize.py --ado data/ado.json --meetings meetings.json [--today 2026-05-10]
    python3 scripts/prioritize.py --items items.json --meetings meetings.json --json

Input: JSON files with work items and meetings from ADO/Work IQ.
Output: Ranked priorities and detected conflicts.
"""

import argparse
import json
import sys
from datetime import datetime, date


def parse_time(t):
    """Parse HH:MM time string to minutes since midnight."""
    parts = t.split(":")
    return int(parts[0]) * 60 + int(parts[1])


def detect_conflicts(meetings):
    """Find overlapping meetings. Returns list of conflict groups."""
    if not meetings:
        return []

    sorted_m = sorted(meetings, key=lambda m: m.get("startTime", "00:00"))
    conflicts = []
    i = 0
    while i < len(sorted_m):
        group = [sorted_m[i]]
        end = parse_time(sorted_m[i].get("endTime", "00:00"))
        j = i + 1
        while j < len(sorted_m):
            start_j = parse_time(sorted_m[j].get("startTime", "00:00"))
            if start_j < end:
                group.append(sorted_m[j])
                end_j = parse_time(sorted_m[j].get("endTime", "00:00"))
                if end_j > end:
                    end = end_j
                j += 1
            else:
                break
        if len(group) > 1:
            conflicts.append({
                "startTime": group[0].get("startTime"),
                "endTime": max(m.get("endTime", "00:00") for m in group),
                "meetings": [m.get("title", "Unknown") for m in group],
            })
        i = j if j > i + 1 else i + 1
    return conflicts


def find_deep_work_blocks(meetings, day_start="09:00", day_end="18:00", min_minutes=60):
    """Find gaps of min_minutes+ between meetings."""
    if not meetings:
        return [{"startTime": day_start, "endTime": day_end, "durationMinutes": parse_time(day_end) - parse_time(day_start)}]

    sorted_m = sorted(meetings, key=lambda m: m.get("startTime", "00:00"))
    blocks = []
    current = parse_time(day_start)
    end_of_day = parse_time(day_end)

    for m in sorted_m:
        m_start = parse_time(m.get("startTime", "00:00"))
        if m_start > current and (m_start - current) >= min_minutes:
            blocks.append({
                "startTime": f"{current // 60:02d}:{current % 60:02d}",
                "endTime": m.get("startTime"),
                "durationMinutes": m_start - current,
            })
        m_end = parse_time(m.get("endTime", "00:00"))
        if m_end > current:
            current = m_end

    if end_of_day > current and (end_of_day - current) >= min_minutes:
        blocks.append({
            "startTime": f"{current // 60:02d}:{current % 60:02d}",
            "endTime": day_end,
            "durationMinutes": end_of_day - current,
        })

    return blocks


def prioritize_items(items, today_str=None):
    """Rank work items by priority P0-P3."""
    today = datetime.strptime(today_str, "%Y-%m-%d").date() if today_str else date.today()

    ranked = []
    for item in items:
        state = (item.get("state") or "").lower()
        due = item.get("dueDate")
        due_date = datetime.strptime(due[:10], "%Y-%m-%d").date() if due else None
        item_id = item.get("id")

        if due_date and due_date <= today:
            priority, reason = "P0", "Due today or overdue"
        elif state in ("in progress", "active"):
            priority, reason = "P0", "In Progress — active work"
        elif state in ("in review",):
            priority, reason = "P1", "In Review — needs follow-up"
        elif due_date and due_date <= today + __import__("datetime").timedelta(days=(4 - today.weekday()) if today.weekday() <= 4 else 7):
            priority, reason = "P1", "Due this week"
        elif state in ("new", "to do"):
            priority, reason = "P2", "New/To Do — current sprint"
        else:
            priority, reason = "P3", "Backlog"

        ranked.append({
            "workItemId": item_id,
            "priority": priority,
            "reason": reason,
        })

    order = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}
    ranked.sort(key=lambda x: order.get(x["priority"], 9))
    return ranked


def main():
    parser = argparse.ArgumentParser(description="Prioritize work items and detect conflicts")
    parser.add_argument("--items", default=None, help="JSON file with work items array (legacy, prefer --ado)")
    parser.add_argument("--ado", default=None, help="Path to data/ado.json — reads work items directly")
    parser.add_argument("--meetings", required=True, help="JSON file with meetings array")
    parser.add_argument("--today", default=None, help="Today's date YYYY-MM-DD (default: today)")
    parser.add_argument("--json", action="store_true", help="Output as JSON")
    args = parser.parse_args()

    # Load work items from --ado (preferred) or --items (legacy)
    if args.ado:
        with open(args.ado) as f:
            ado_data = json.load(f)
        items = [{"id": wi["id"], "title": wi["title"], "state": wi["state"],
                  "type": wi["type"], "iterationPath": wi["iterationPath"],
                  "dueDate": wi.get("dueDate")}
                 for wi in ado_data.get("data", {}).get("workItems", [])]
    elif args.items:
        with open(args.items) as f:
            items = json.load(f)
    else:
        print("Error: provide either --ado or --items", file=sys.stderr)
        sys.exit(1)

    with open(args.meetings) as f:
        meetings = json.load(f)

    conflicts = detect_conflicts(meetings)
    deep_work = find_deep_work_blocks(meetings)
    priorities = prioritize_items(items, args.today)

    result = {
        "conflicts": conflicts,
        "deepWorkBlocks": deep_work,
        "priorityRanking": priorities,
        "summary": {
            "totalItems": len(items),
            "p0Count": sum(1 for p in priorities if p["priority"] == "P0"),
            "p1Count": sum(1 for p in priorities if p["priority"] == "P1"),
            "p2Count": sum(1 for p in priorities if p["priority"] == "P2"),
            "p3Count": sum(1 for p in priorities if p["priority"] == "P3"),
            "conflictCount": len(conflicts),
            "deepWorkMinutes": sum(b["durationMinutes"] for b in deep_work),
        },
    }

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        s = result["summary"]
        print(f"Priorities: {s['p0Count']} P0, {s['p1Count']} P1, {s['p2Count']} P2, {s['p3Count']} P3")
        print(f"Conflicts: {s['conflictCount']}")
        print(f"Deep work: {s['deepWorkMinutes']} minutes available")
        if conflicts:
            print("\nConflict zones:")
            for c in conflicts:
                print(f"  {c['startTime']}-{c['endTime']}: {', '.join(c['meetings'])}")


if __name__ == "__main__":
    main()
