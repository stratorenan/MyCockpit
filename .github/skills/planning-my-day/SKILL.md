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
- **Today's meetings**: "What are all my meetings today? Include title, start time, end time, number of attendees, my RSVP status (accepted, tentative, or declined), and Teams join link."
- **This week's meetings**: "What are all my meetings for the rest of this week (Monday through Friday)? Include title, start time, end time, number of attendees, and my RSVP status." — Fetch this EVERY run, not just on the first run of the week. Meeting counts change as new meetings are added/cancelled.
- **Yesterday context**: "What meetings did I attend yesterday? Just the titles and times." — Use this to inform `focusReason` with continuity (e.g., "You presented X at yesterday's sync, now iterate on the feedback"). If today is Monday, ask about Friday instead.

Each meeting in `workiq.json` MUST include a `status` field: `"accepted"`, `"tentative"`, `"declined"`, or `"none"`. Work IQ returns RSVP status in inconsistent formats across calls. Normalize using this mapping:

| Work IQ returns | Map to |
|----------------|--------|
| Accepted, Busy, Attended | `"accepted"` |
| Organizer | `"accepted"` |
| Tentative | `"tentative"` |
| Declined | `"declined"` |
| Not responded, Not specified, Not yet RSVP'd, none, (empty) | `"none"` |

All times MUST be stored as **UTC with a `Z` suffix** in `workiq.json` (e.g. `"2026-06-15T16:35:00Z"`). The UI already formats every meeting with `timeZone: "Europe/Dublin"`, so it adds the Dublin offset for you (+1h in summer/IST, +0h in winter/GMT).

**The one rule: take the clock digits Work IQ reports and append `Z`. Never add, subtract, or convert.**

Work IQ reports a meeting's clock digits already aligned to UTC. So if Work IQ says a meeting is at **4:35 PM**, store it as `16:35:00Z`. The UI then displays it as **17:35 (5:35 PM)** in Dublin — which is what the user sees in Outlook.

**Worked example (summer / IST):**

| Work IQ says | Store in `workiq.json` | UI shows (Dublin) | Outlook shows |
|---|---|---|---|
| 4:35 PM | `16:35:00Z` | 17:35 | 5:35 PM ✓ |
| 1:00 PM | `13:00:00Z` | 14:00 | 2:00 PM ✓ |

**Do NOT (each of these causes the recurring "1 hour behind" bug):**
- Do NOT treat Work IQ's time as Dublin-local and subtract an hour to "get UTC." The digits are already the UTC digits — appending `Z` is the whole job.
- Do NOT trust or copy any `+01:00` (or other) offset Work IQ returns when you ask it for ISO 8601. Work IQ's offsets are unreliable and have repeatedly produced times an hour off. Keep the clock digits, drop the offset, use `Z`.
- Do NOT run an "empirical timezone test" and reason your way into a conversion. There is no conversion — just append `Z`.

**Verify (mandatory):** After writing `workiq.json`, pick one meeting and compare what the user sees in Outlook to what you stored. In summer, the Dublin time shown must equal the stored UTC hour **+ 1** (winter: + 0). If the dashboard shows a time **1 hour behind** Outlook, you subtracted an hour — remove the subtraction and store Work IQ's raw clock digits with `Z`.

### 1b. ADO Work Items

Use the ADO MCP tools:
- `wit_my_work_items` with project `Engineering` to get ALL work items assigned to me
- Fetch full details for EVERY work item returned using `wit_get_work_items_batch_by_ids` (batch in groups of 50 if needed). Include: title, description (plain text summary, max 500 chars), full description (raw HTML from System.Description — preserve all HTML tags exactly as-is), state, type, iteration path, due date, and any remaining work/effort fields
- **IMPORTANT**: Every work item you reference in `hello.json` (priorityRanking, suggestedFlow) MUST exist in `ado.json`. If a work item ID appears in the analysis, it MUST be in the raw data file. Fetch ALL items, not just the top N.
- **Preserve fullDescription**: Before overwriting `ado.json`, read the existing file. For any work item whose state has NOT changed, copy the `fullDescription` field from the previous file instead of re-fetching it. Only re-fetch `fullDescription` for new items or items whose state changed.
- **Track state changes**: Compare the new work item states against the previous `ado.json`. Record any items that changed state (e.g., "In Progress → Done", "New → In Progress") — these go into `hello.json` as `stateChanges`.

### 1c. GitHub PRs and Commits

Use the GitHub MCP tools to check for PR review requests and recent commits:
- `search_pull_requests` with query `review-requested:@me is:open` to find PRs where your review is requested
- Also check `search_pull_requests` with query `involves:@me is:open` for PRs you're involved in
- Add any PRs found to `github.json` and surface review requests as email actions in `hello.json`

**Commits**: Fetch your latest 5 commits across ALL repositories you contribute to:
- Use `search_commits` with query `author:@me sort:author-date-desc` to find your most recent commits across all repos
- For each commit, capture: `sha` (7-char abbreviated), `message` (first line), `repository` (owner/repo), `authoredAt`, and `webUrl`
- Sort by `authoredAt` descending and keep the top 5
- These populate the `commits[]` array in `github.json`

### 1d. Emails

Use Work IQ (`ask_work_iq`) to fetch:
- "What are my unread emails and any emails from the last 3 days that require action? Include sender, subject, and a brief summary of what action is needed."

### 1e. Teams Messages

Use Work IQ (`ask_work_iq`) to fetch:
- "What are my Teams chat messages from yesterday in chats that are marked as Priority or Favorites? Include the chat name, sender, message preview, and timestamp."

Surface any actionable messages (direct asks, approvals, questions waiting for your reply) as `emailActions` in `hello.json` with `urgency` based on how time-sensitive they are. Mark the source clearly in the `action` field (e.g., "Teams: Joel asked about the break-glass timeline in your 1:1 chat").

## Step 2 — Prioritize and Detect Conflicts

**First, update the raw data files** so the dashboard has fresh data:
1. Write `data/workiq.json` — meetings + emails matching `specs/001-bento-dashboard/contracts/workiq.json.md`
2. Write `data/ado.json` — work items, PRs, pipelines matching `specs/001-bento-dashboard/contracts/ado.json.md`
3. Write `data/github.json` — PRs, workflows, commits matching `specs/001-bento-dashboard/contracts/github.json.md`

Each file MUST include a `fetchedAt` ISO timestamp.

**Then run the prioritization script:**

Save today's meetings as a temporary JSON file, then run the script pointing at `data/ado.json` directly (no need to create a temp items file):

```bash
python3 .github/skills/planning-my-day/scripts/prioritize.py \
  --ado data/ado.json \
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

Clean up temp files after: `rm -f /tmp/plan-meetings.json`

## Step 3 — Build the Plan

Using the script output, build the plan:

### Suggested Flow
Create a time-blocked plan:
- Map P0 work items to the longest deep work blocks
- Allocate exactly 1 hour for admin work (email triage, Slack, Teams messages, approvals) — this is a fixed daily block, never shorter
- Note which meetings are optional (office hours) vs must-attend (standups, 1:1s, spec reviews)
- Include natural deadlines if a meeting later relates to a work item (e.g., "get review-ready before the 19:00 spec review")

### Agent Analysis
Write an `agentAnalysis` paragraph (2–3 sentences) that:
- Summarizes the day's shape (heavy/light meetings, deep work availability)
- Gives a concrete suggestion on what to prioritize first and why
- Mentions any time-sensitive items (overdue tasks, urgent emails, upcoming deadlines)
This is displayed prominently on the Summary dashboard below the greeting.

### Email Action Items
Extract actionable items: approval requests, review requests, meeting follow-ups, direct asks.
Each email action MUST include a `reason` explaining why the agent flagged it at that urgency level (e.g., "Has a hard deadline this sprint" or "Direct ask from your manager").

### Full Week Overview
Produce a `week` array (NOT `restOfWeek`) covering **all 5 weekdays Monday through Friday** of the current week — the array MUST always have exactly 5 entries:
- For **past days** (before today, not including today): include `isPast: true`, meeting count and hours from Work IQ historical data
- For **today**: include `isPast: false` with today's meeting data
- For **future days**: include `isPast: false` with upcoming meeting data
- Each entry: `date`, `dayOfWeek`, `meetingCount`, `meetingHours`, `focus` (one-line summary), `reason` (why the agent suggests this focus), `isPast` (boolean)

**Example:** If today is Wednesday May 14, the array is:
```
[Mon May 12 (isPast:true), Tue May 13 (isPast:true), Wed May 14 (isPast:false), Thu May 15 (isPast:false), Fri May 16 (isPast:false)]
```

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

Write ONLY the AI analysis to `data/hello.json` using the schema in `references/output-schema.json`.

**Key rules for `hello.json`:**
- `userName` is REQUIRED — the user's first name (e.g., "Renan"). Derive from the ADO identity or Work IQ profile.
- `adoBaseUrl` is REQUIRED — the base URL for the user's ADO project (e.g., "https://dev.azure.com/IdentityDivision/Engineering"). Derive from the ADO work item URLs.
- `priorityRanking` uses `workItemId` — the Summary page looks up details from `ado.json`
- `suggestedFlow` uses `relatedWorkItemId` — same lookup
- `conflicts` uses `meetingTitles` (short strings) since meeting IDs aren't stable
- `meetingRecommendations` is REQUIRED — an array with one entry per meeting today. Each entry has `meetingTitle` (exact title from the calendar), `recommended` (boolean — should the user attend?), and `reason` (why or why not). Use this logic:
  - **Recommended**: 1:1s, standups, spec reviews, small-group syncs related to active work items, meetings the user organized
  - **Not recommended**: Large office hours (50+ attendees), tentative meetings with no direct relevance to current sprint work, sessions that overlap with a higher-priority meeting
  - Every meeting MUST have an entry — no meeting should be left without a recommendation
- `focusReason` is REQUIRED — a 3-5 sentence deep reasoning paragraph explaining why the #1 priority task is the most important thing to work on today. Connect it to upcoming meetings, deadlines, sprint goals, team dependencies, and career impact. Be specific — reference real meeting names, dates, and people.
- `stateChanges` is REQUIRED — an array of work items whose state changed since the last run. Each entry: `{ workItemId, title, previousState, newState }`. Compare against the previous `ado.json`. If no previous file exists or no changes, use an empty array. Items that moved to "Done" or "Closed" are displayed in a "Completed Today" celebration section.
- `emailActions` uses `subject` as the key — the Summary page can match to `workiq.json`
- `salutation` is REQUIRED — a personalized, natural greeting that feels fresh every time. It should mention the user's first name, acknowledge the time of day (morning/afternoon/evening), and set the tone for the plan. Be creative and vary the phrasing — don't follow a rigid template. Examples:
  - "Good evening, Renan! Let's make the most of what's left today."
  - "Hey Renan — quiet Monday afternoon ahead. Here's how I'd play it."
  - "Morning, Renan! You've got a packed day — let me help you navigate it."
  - "Happy Friday, Renan! Light calendar today — time to close out the sprint."
  The agent MUST determine morning/afternoon/evening based on the current time (morning < 12:00, afternoon 12:00–17:00, evening > 17:00).
- `greeting` is REQUIRED — a one-sentence summary of what the agent did, written in a warm but concise tone. Vary the phrasing each run. Examples:
  - "I've looked at your calendar, backlog, and inbox — here's the plan."
  - "Your agenda's been analyzed. Here's what I'd focus on."
  - "I've crunched the numbers on your meetings and priorities."
- `agentAnalysis` is REQUIRED — a 1–2 sentence summary of the day with key numbers bolded in the text. Include meeting count, priority items, email actions, and deep work hours. Example: "You have **7 meetings**, **5 priority items**, and **2 email actions** today. You have **5.0h of deep work** available — make the most of it!"
- `flowRecommendationReason` is REQUIRED — a 1–2 sentence explanation of why the suggested time allocation was chosen (e.g., "5h deep work protects focus for overdue P0 items")
- `week` is a full Mon–Fri array with `isPast` booleans — NOT just remaining days
- Every entry has a `reason` explaining the AI's recommendation
- Do NOT duplicate titles, states, URLs, or any data already in `workiq.json`, `ado.json`, or `github.json`
- Do NOT hardcode any org, project, or user-specific values in the UI — ALL such data must come from this JSON

### Verify

**Date accuracy check (MANDATORY before writing JSON):**
Before writing `hello.json`, run this command to get the correct current date and day of week:
```bash
date '+%Y-%m-%d %A'
```
Use the output to verify:
- `today.date` matches the current date
- `today.dayOfWeek` matches the current day of week
- Each entry in `week` has the correct `dayOfWeek` for its `date` — do NOT guess day names, calculate them from the date
- Dates are consecutive workdays (Mon-Fri) starting from the next weekday after today

**Common LLM error**: Agents frequently get day-of-week wrong (e.g., calling May 12 "Monday" when it's actually Tuesday). ALWAYS verify with the `date` command. If today is Sunday, the week starts Monday = tomorrow. If today is Saturday, Monday = day after tomorrow.

```bash
python3 .github/skills/planning-my-day/scripts/validate_output.py data/hello.json data/ado.json
```

**Post-output checklist:**
- [ ] Terminal plan displayed with all sections
- [ ] All 4 data files written (`workiq.json`, `ado.json`, `github.json`, `hello.json`)
- [ ] Every `workItemId` in `hello.json` exists in `ado.json` (validation script checks this)
- [ ] All dates and day-of-week labels verified correct (validation script checks this)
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

- **Store all meeting times as UTC with a `Z` suffix** — take the clock digits Work IQ reports and append `Z`; never add, subtract, or convert. Ignore any `+01:00` offset Work IQ returns (it's unreliable). Example: Work IQ "4:35 PM" → store `"2026-06-15T16:35:00Z"` → UI shows `17:35` in Dublin (summer) = what Outlook shows. If the dashboard is 1 hour behind Outlook, you subtracted an hour — don't.
- Do NOT ask for confirmation between steps — gather all data and produce the full plan in one go
- Be opinionated about priorities — tell me what to focus on and why, don't just list things
- If it's a weekend, plan for Monday
- If no meetings, celebrate the deep work opportunity
