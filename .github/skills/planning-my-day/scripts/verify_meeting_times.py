#!/usr/bin/env python3
"""Verify meeting times in workiq.json round-trip correctly to Europe/Dublin.

This guards against the recurring "meetings display 1 hour early/late" bug. The
dashboard stores meeting times as UTC (``...Z``) and renders them with
``timeZone: "Europe/Dublin"``. Therefore the stored value MUST be the true UTC
instant Work IQ returned — never the Dublin wall-clock time, and never a value
with an hour manually added or subtracted.

What this script does:
  1. Fails if any start/end time is missing the ``Z`` suffix or carries an
     explicit offset like ``+01:00`` (the classic failure modes).
  2. Prints every meeting's stored UTC value next to the Dublin time the
     dashboard will actually display, so you can eyeball it against Outlook.
  3. Optionally auto-asserts each meeting's Dublin start (and end) against an
     expected map captured from the calendar (``--expect``). This is the only
     way to catch a silent 1-hour offset automatically — always provide it.

Usage:
  # Print-and-eyeball mode (prints Dublin renders; only structural checks fail):
  python3 verify_meeting_times.py data/workiq.json

  # Auto-assert mode (RECOMMENDED): pass the Dublin wall-clock times you see in
  # Outlook / that Work IQ reports, keyed by meeting title.
  python3 verify_meeting_times.py data/workiq.json --expect '{
    "GS Design Sync": "17:35",
    "Auto-Layout / Vibe Coding Office Hours with Renan (2026)": "18:05"
  }'

Exit codes: 0 = all checks passed, 1 = a problem was found.
"""
import argparse
import json
import re
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

DUBLIN = ZoneInfo("Europe/Dublin")
UTC = ZoneInfo("UTC")
STRICT_Z = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$")


def to_dublin(value: str) -> datetime:
    """Parse a stored time string the same way the dashboard's `new Date()` does."""
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(DUBLIN)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workiq", help="Path to workiq.json")
    parser.add_argument(
        "--expect",
        help="JSON object mapping meeting title -> expected Dublin start time "
        '("HH:MM", 24h). Optionally "HH:MM-HH:MM" to also assert the end time.',
    )
    args = parser.parse_args()

    with open(args.workiq, encoding="utf-8") as fh:
        meetings = json.load(fh)["data"]["meetings"]

    expect = json.loads(args.expect) if args.expect else {}
    problems: list[str] = []

    print(f"\nVerifying {len(meetings)} meeting(s) — stored UTC → Dublin (what the dashboard shows):\n")
    for m in meetings:
        title = m.get("title", "(untitled)")
        for field in ("startTime", "endTime"):
            raw = m.get(field, "")
            if not STRICT_Z.match(raw):
                problems.append(
                    f"{title}: {field}={raw!r} is not strict UTC. It MUST look like "
                    f"'2026-06-09T16:35:00Z' (Z suffix, no '+01:00' offset)."
                )
        try:
            d_start = to_dublin(m["startTime"])
            d_end = to_dublin(m["endTime"])
        except (KeyError, ValueError):
            continue
        print(
            f"  {m['startTime']} → {d_start:%H:%M} Dublin "
            f"(ends {d_end:%H:%M})  |  {title}"
        )

        if title in expect:
            spec = expect[title]
            want_start, _, want_end = spec.partition("-")
            if d_start.strftime("%H:%M") != want_start.strip():
                problems.append(
                    f"{title}: dashboard would show {d_start:%H:%M} Dublin but the "
                    f"calendar says {want_start.strip()}. Off by "
                    f"{_delta(d_start.strftime('%H:%M'), want_start.strip())}. "
                    "Do NOT add/subtract hours — store the UTC value Work IQ "
                    "returned as-is (Dublin start minus 1h in summer / 0h in winter)."
                )
            if want_end and d_end.strftime("%H:%M") != want_end.strip():
                problems.append(
                    f"{title}: end shows {d_end:%H:%M} Dublin but calendar says "
                    f"{want_end.strip()}."
                )

    unmatched = [t for t in expect if not any(m.get("title") == t for m in meetings)]
    for t in unmatched:
        problems.append(f"--expect title not found in workiq.json: {t!r}")

    print()
    if problems:
        print("✗ Meeting-time verification FAILED:")
        for p in problems:
            print(f"  - {p}")
        return 1

    if expect:
        print("✓ All meeting Dublin times match the calendar and use strict UTC.")
    else:
        print(
            "✓ Structural checks passed (all times are strict UTC). "
            "No --expect map was given, so confirm the Dublin column above "
            "matches Outlook before continuing."
        )
    return 0


def _delta(got: str, want: str) -> str:
    fmt = "%H:%M"
    diff = (datetime.strptime(got, fmt) - datetime.strptime(want, fmt)).total_seconds() / 3600
    return f"{diff:+.0f}h"


if __name__ == "__main__":
    sys.exit(main())
