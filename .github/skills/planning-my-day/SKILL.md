---
name: planning-my-day
description: >-
  Plan my day and week by fetching calendar, ADO work items, and emails to
  generate a prioritized daily plan. Use when the user says "plan my day",
  "what should I work on", "daily plan", "weekly plan", "prioritize my work",
  or wants a structured schedule with priorities and conflict resolution.
  Do NOT use for scheduling meetings, modifying ADO items, or sending emails.
---

# Planning My Day

Analyze calendar, ADO work items, and emails, then produce a structured daily plan for TODAY and a lighter overview for the REST OF THE WEEK.

## Table of Contents

- [When NOT to Use](#when-not-to-use)
- [Workflow](#workflow)
- [Step 1 — Gather Data](#step-1--gather-data)
- [Step 2 — Prioritize and Detect Conflicts](#step-2--prioritize-and-detect-conflicts)
- [Step 3 — Build the Plan](#step-3--build-the-plan)
- [Step 4 — Output and Verify](#step-4--output-and-verify)
- [Edge Cases](#edge-cases)
- [Example — Happy Path](#example--happy-path)
- [Example — No Meetings Day](#example--no-meetings-day)
- [Example — Back-to-Back Meetings](#example--back-to-back-meetings)

## When NOT to Use

- Scheduling or creating new meetings
- Modifying, updating, or closing ADO work items
- Sending or replying to emails
- Weekend planning for production work (suggest Monday instead)

## Workflow

- Gather data from calendar, ADO, and email (Step 1)
- Run priority ranking and conflict detection via script (Step 2)
- Build the time-blocked plan (Step 3)
- Output to terminal and write JSON file (Step 4)

## Step 1 — Gather Data

### 1a. Calendar

Use Work IQ (`ask_work_iq`) to fetch:
- **Today's meetings**: "What are all my meetings today? Include title, start time, end time, number of attendees, and Teams join link."
- **This week's meetings**: "What are all my meetings for the rest of this week (Monday through Friday)? Include title, start time, end time, and number of attendees."

All times MUST be displayed in **Europe/Dublin** timezone.

### 1b. ADO Work Items

Use the ADO MCP tools:
- `wit_my_work_items` with project `Engineering` to get all work items assigned to me
- For the top 15 work items, use `wit_get_work_items_batch_by_ids` to get full details including: title, state, type, iteration path, due date, and any remaining work/effort fields

### 1c. Emails

Use Work IQ (`ask_work_iq`) to fetch:
- "What are my unread emails and any emails from the last 3 days that require action? Include sender, subject, and a brief summary of what action is needed."

## Step 2 — Prioritize and Detect Conflicts

Save the gathered meetings and work items as temporary JSON files, then run the prioritization script:

```bash
python3 .github/skills/planning-my-day/scripts/prioritize.py \
  --items /tmp/plan-items.json \
  --meetings /tmp/plan-meetings.json \
  --today "$(date +%Y-%m-%d)" \
  --json
```

The script handles deterministically:
- **Conflict detection**: Finds overlapping meetings and groups them
- **Deep work blocks**: Identifies gaps of 1+ hours between meetings
- **Priority ranking**: Ranks work items P0-P3 using this logic:
  - 🔴 P0: Due today/overdue OR state is In Progress/Active
  - 🟡 P1: In Review OR due this week
  - 🟢 P2: New/To Do in current sprint
  - ⚪ P3: Everything else

Clean up temp files after: `rm -f /tmp/plan-items.json /tmp/plan-meetings.json`

## Step 3 — Build the Plan

Using the script output, build the plan:

### Today's Schedule
- List all meetings in a table: Time | Meeting | Status (Busy/Tentative)
- For each conflict zone from the script, recommend which to attend based on: attendee count, recurring standup vs office hours, relation to active P0 work items

### Suggested Flow
Create a time-blocked plan:
- Map P0 work items to the longest deep work blocks
- Allocate 30 min for email triage
- Note which meetings are optional (office hours) vs must-attend (standups, 1:1s, spec reviews)
- Include natural deadlines if a meeting later relates to a work item (e.g., "get review-ready before the 19:00 spec review")

### Email Action Items
Extract actionable items: approval requests, review requests, meeting follow-ups, direct asks.

### Rest of Week
For each remaining workday: meeting count, meeting hours, due dates, one-line focus summary.

## Step 4 — Output and Verify

### Terminal Output

Display the full plan using this structure:

```
## 📅 Today's Schedule — [Day, Date] (Dublin time)
[Table: Time | Meeting | Status]

### ⚠️ Conflict Zones
[List conflicts with recommendation]

### 🕐 Deep Work Blocks
[List available focus blocks with duration]

## 🎯 Today's Priorities
### 🔴 P0 — Must Do
### 🟡 P1 — Should Do
### 🟢 P2 — Nice to Do

## 📧 Email Action Items
[List with sender, subject, action needed]

## 💡 Suggested Flow
[Table: Block | Focus]

## 📆 Rest of Week
[Table: Day | Meetings | Hours | Due Dates | Focus]
```

### JSON Output

Write the plan to `data/hello.json` using the schema in `references/output-schema.json`.

### Verify

```bash
python3 .github/skills/planning-my-day/scripts/validate_output.py data/hello.json
```

**Post-output checklist:**
- [ ] Terminal plan displayed with all sections
- [ ] `data/hello.json` written
- [ ] Validation script passes (exit code 0)
- [ ] Temp files cleaned up

## Edge Cases

| Scenario | Behavior |
|----------|----------|
| Weekend | Generate plan for next Monday. Note: "It's the weekend — here's your Monday plan." |
| No meetings today | Celebrate the deep work day. Entire day is one deep work block. |
| 8+ hours of meetings | Flag: "Heavy meeting day — no deep work blocks available. Consider declining optional meetings." |
| No ADO items found | Note: "No active work items found. Check if you're looking at the right project." |
| No actionable emails | Note: "Inbox clear — no action items from email." |

## Example — Happy Path

**User:** "Plan my day"

```
→ Fetch calendar, ADO items, emails
→ Run prioritize.py → 3 P0, 2 P1, 5 P2, 2 conflicts, 180 min deep work
→ Display:

## 📅 Today's Schedule — Monday, May 12 (Dublin time)

| Time | Meeting | Status |
|------|---------|--------|
| 15:10-16:00 | RAI-UX Office Hours | Tentative |
| 15:35-16:20 | ISV Onboarding Sync | Tentative |
| 16:05-16:30 | Sprint Check-in | Busy |
| 16:35-17:00 | GS Design Sync | Busy |

### ⚠️ Conflict Zone: 15:10-16:20
3 meetings overlap. Recommend: attend RAI-UX Office Hours (relevant to AI transparency work), skip ISV Onboarding.

### 🕐 Deep Work: 09:00-15:10 (6h 10m)

## 🎯 P0 — Must Do
- 3593286: Finalize landscape view design (due today)
- 3590508: Phase Rollout UX Redesign (In Progress)

## 💡 Suggested Flow
| Block | Focus |
|-------|-------|
| 09:00-09:30 | Email triage |
| 09:30-12:00 | Deep work: Landscape view design (P0, due today) |
| 12:00-13:00 | Lunch |
| 13:00-15:00 | Deep work: Phase Rollout UX (P0) |
| 15:10-16:00 | RAI-UX Office Hours |
| 16:05-16:30 | Sprint Check-in |
| 16:35-17:00 | GS Design Sync — bring landscape view progress |
```

## Example — No Meetings Day

```
## 📅 Today's Schedule — Wednesday, May 14 (Dublin time)

No meetings today! 🎉

### 🕐 Deep Work: 09:00-18:00 (9h)

## 💡 Suggested Flow
| Block | Focus |
|-------|-------|
| 09:00-09:30 | Email triage |
| 09:30-12:30 | Deep work: Highest priority P0 item |
| 12:30-13:30 | Lunch |
| 13:30-17:30 | Deep work: Second P0 or P1 items |
| 17:30-18:00 | End-of-day review and tomorrow prep |
```

## Example — Back-to-Back Meetings

```
## 📅 Today's Schedule — Thursday, May 15 (Dublin time)

8 meetings, 7.5 hours of meetings.
⚠️ Heavy meeting day — no deep work blocks over 1 hour.

## 💡 Suggested Flow
| Block | Focus |
|-------|-------|
| 09:00-09:45 | Only gap: quick email triage + Slack catch-up |
| Rest of day | Meetings — consider declining 1 optional meeting to create a work block |
```

## Important Rules

- Always display times in **Europe/Dublin** timezone
- Do NOT ask for confirmation between steps — gather all data and produce the full plan in one go
- Be opinionated about priorities — tell me what to focus on and why, don't just list things
- If it's a weekend, plan for Monday
- If no meetings, celebrate the deep work opportunity
