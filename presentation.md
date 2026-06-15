# MyCockpit — Presentation Deck Brief

> **Purpose**: This document provides all the context an AI agent needs to generate a polished presentation deck (PPTX) about MyCockpit. Read this entire file before creating slides.

---

## Metadata

- **Presenter**: Renan Rios, UX Designer — Identity & Network Access (IDNA), Microsoft Entra
- **Audience**: UX AI Day — NPF Cross-team Share out (~70 attendees, mix of designers, PMs, and engineers across Microsoft security products)
- **Duration**: 10 minutes (8 slides max + optional appendix)
- **Tone**: Conversational, demo-driven, inspiring. Show what's possible when designers build with AI agents. Avoid corporate jargon — this is a maker sharing their craft.
- **Visual style**: Dark theme preferred. Clean, minimal slides with large screenshots and short text. Use monospace font for code/technical elements. Accent color: blue/purple gradient.

---

## Slide 1 — Title

**MyCockpit**
*A personal productivity dashboard powered by GitHub Copilot skills*

- Subtitle: "How I built an AI-powered command center for my workday — in a weekend."
- Presenter: Renan Rios · UX Designer · IDNA / Microsoft Entra
- Date: May 27, 2026

---

## Slide 2 — The Problem

**Title**: "Context switching is killing my productivity"

**Key points** (use icons or simple visuals, not bullet walls):

- Every morning I open **5+ tabs**: Outlook calendar, Azure DevOps backlog, GitHub PRs, Teams, email — just to understand what I should work on
- Meetings overlap constantly — I have **13 meetings today**, 8 of them at the same time. Which ones actually matter?
- Work items pile up across sprints. Which are P0? Which are blocked? Which did I just close?
- There's no single view that says: **"Here's what matters today, here's what you should do, and here's the context you need."**

**Emotional hook**: "I was spending 30+ minutes every morning just *figuring out* what to work on — before actually doing any work."

---

## Slide 3 — The Vision

**Title**: "What if an AI agent could plan my day?"

**MyCockpit is a personal productivity dashboard that:**

1. **Aggregates** your work context from M365 (calendar, email), Azure DevOps (work items, PRs, pipelines), and GitHub (PRs, workflows, commits) into one view
2. **Analyzes** your day — detects meeting conflicts, ranks work item priorities, identifies email actions
3. **Recommends** a time-blocked daily plan — tells you what to focus on, which meetings to skip, and why
4. **Runs locally** — your data stays on your machine. No cloud service, no database, no API keys beyond your existing MCP connections

**The key insight**: The dashboard doesn't just *display* data. An AI agent *reasons* about your data and produces an opinionated plan. It's not a dashboard — it's a **copilot for your workday**.

---

## Slide 4 — How It Works: The Skill

**Title**: "Plan My Day — a GitHub Copilot skill"

**Explain the core skill workflow with a simple flow diagram:**

```
User says "Plan my day"
        ↓
┌─────────────────────────────┐
│  Step 1: Gather Data        │
│  • Work IQ MCP → calendar,  │
│    emails, Teams messages    │
│  • ADO MCP → work items,    │
│    PRs, pipelines            │
│  • GitHub MCP → PRs,        │
│    workflows, commits        │
└────────────┬────────────────┘
             ↓
┌─────────────────────────────┐
│  Step 2: Prioritize         │
│  • Python script ranks      │
│    items P0–P3               │
│  • Detects meeting conflicts │
│  • Finds deep work blocks    │
└────────────┬────────────────┘
             ↓
┌─────────────────────────────┐
│  Step 3: Build the Plan     │
│  • AI generates time-blocked │
│    schedule                  │
│  • Meeting recommendations   │
│  • Email action items        │
│  • Focus reasoning           │
└────────────┬────────────────┘
             ↓
┌─────────────────────────────┐
│  Step 4: Output             │
│  • Writes 4 JSON files to   │
│    data/ directory           │
│  • Dashboard auto-updates    │
│  • Terminal shows full plan  │
└─────────────────────────────┘
```

**Key technical details to mention:**
- The skill is defined in `.github/skills/planning-my-day/SKILL.md` — it's a markdown file that instructs the AI agent
- A **deterministic Python script** (`prioritize.py`) handles conflict detection and priority ranking — not left to LLM randomness
- The AI handles the **creative reasoning**: salutations, focus explanations, meeting recommendations, suggested flow
- **3 MCP data sources**: Work IQ (M365 Copilot), Azure DevOps MCP, GitHub MCP
- All data stored as **local JSON files** — the dashboard reads them with Next.js server components. No database.

---

## Slide 5 — The Interface: Summary Page

**Title**: "Your day, at a glance"

**Include a screenshot or mockup description of the Summary page (`/summary`). Key UI sections:**

1. **Greeting banner** — personalized AI salutation with time-of-day awareness. Example: *"Morning, Renan! Big day — you're demoing MyCockpit at UX AI Day this afternoon."*
2. **Agent Analysis card** — bold summary: "You have **13 meetings**, **4 P0 items**, and **3 email actions** today. With **7.2h of deep work** available, focus on Risk Campaign UX."
3. **Suggested Flow timeline** — horizontal bar chart showing time-blocked schedule. Color-coded: green for deep work, blue for meetings, yellow for admin, gray for breaks. Each block shows the activity name and related work item.
4. **Priority ranking** — work items ranked P0–P3 with priority badges. Clicking a work item opens a detail dialog with full description pulled from ADO.
5. **Meeting recommendations** — each meeting has an AI "Recommended" or "Skip" badge with tooltip explaining why. Example: *"Must-attend — you're presenting a 10-minute MyCockpit demo."*
6. **Focus Reason card** — expandable card explaining *why* the #1 task is the most important. References specific meetings, people, and deadlines.
7. **Weekly overview** — bar chart showing meeting hours per day (Mon–Fri) with past days dimmed.
8. **State changes** — "Completed since last run" celebration section showing items that moved to Done.
9. **Conflict zones** — highlighted with recommendation on which meetings to attend.

**Design language**: Built with shadcn/ui components, Tailwind CSS 4, Phosphor Icons. Dark and light theme support via `next-themes`. The AI's voice is marked with a ✨ sparkle icon throughout the UI.

---

## Slide 6 — The Interface: Other Pages

**Title**: "Deep dives when you need them"

**4 pages, each with a focused view:**

| Page | Route | What It Shows |
|------|-------|---------------|
| **Dashboard** | `/` | Bento grid overview — KPI cards, work item distribution chart, pipeline status, PR reviews, email gauge, meeting timeline, activity feed |
| **Summary** | `/summary` | AI-generated daily plan (the star of the show) |
| **Meetings** | `/meetings` | Today's calendar with conflict detection and RSVP status |
| **Work Items** | `/workitems` | Full ADO backlog with state, type, iteration, and priority |
| **GitHub** | `/github` | Open PRs, failing workflows, recent commits |

**Sidebar navigation** with collapsible design. Data source indicators show which MCP feeds which section. Theme selector in the footer.

---

## Slide 7 — What Makes This Different

**Title**: "Not just a dashboard — a reasoning engine"

**Three differentiators** (use a 3-column layout):

### 1. Opinionated, not neutral
> Traditional dashboards show you data. MyCockpit tells you **what to do** and **why**. It doesn't just list your meetings — it tells you which to skip and which to attend, with reasoning tied to your actual work items.

### 2. Skill-powered, not code-heavy
> The entire planning logic lives in a **markdown file** (SKILL.md). No backend, no API routes, no database. A designer with basic coding skills can build this. The AI agent reads the skill instructions and executes the workflow using MCP tools.

### 3. Local-first, privacy-respecting
> All data stays on your machine as JSON files. No cloud service, no telemetry, no data leaving your laptop. The skill runs in your VS Code terminal. Sample data ships with the repo so anyone can try it instantly.

**Quote for the slide**: *"The best productivity tool is the one that understands your context — not just your calendar."*

---

## Slide 8 — Try It Yourself

**Title**: "Clone, install, done"

```bash
git clone https://github.com/rpinheiro_microsoft/MyMSDashboard.git
cd MyMSDashboard
npm install
npm run dev
# Open http://localhost:3000 — works immediately with sample data!
```

**What you need to connect your own data:**
- `.env.local` with your ADO org, project, and GitHub username
- MCP connections: Work IQ, ADO MCP, GitHub MCP (standard VS Code MCP setup)
- Say **"plan my day"** to GitHub Copilot — it does the rest

**Call to action**: "Fork it. Customize it. Make it yours. The skill is just a markdown file — change the priorities, add new data sources, or build entirely new skills on top."

---

## Appendix — Technical Architecture (optional slide)

**Title**: "Under the hood"

```
┌──────────────────────────────────────────────────┐
│                  MCP Data Sources                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ Work IQ  │  │ ADO MCP  │  │ GitHub   │       │
│  │ (M365)   │  │          │  │ MCP      │       │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘       │
│       │              │              │             │
└───────┼──────────────┼──────────────┼─────────────┘
        │              │              │
        ▼              ▼              ▼
┌──────────────────────────────────────────────────┐
│              GitHub Copilot Agent                │
│  ┌─────────────────────────────────────────┐     │
│  │  SKILL.md (Planning My Day)             │     │
│  │  • Fetches data from 3 MCP sources      │     │
│  │  • Runs prioritize.py (deterministic)   │     │
│  │  • Generates AI analysis + plan         │     │
│  │  • Writes 4 JSON files                  │     │
│  └─────────────────────────────────────────┘     │
└──────────────────────┬───────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────┐
│                   data/ directory                │
│  workiq.json  ado.json  github.json  hello.json  │
└──────────────────────┬───────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────┐
│              Next.js 16 Dashboard                │
│  • Server components read JSON files             │
│  • shadcn/ui + Tailwind CSS 4                    │
│  • Auto-refreshes every 5 minutes                │
│  • Falls back to data/samples/ for new users     │
└──────────────────────────────────────────────────┘
```

**Tech stack**: Next.js 16 (Turbopack) · React 19 · TypeScript (strict) · shadcn/ui · Tailwind CSS 4 · Phosphor Icons · Recharts

---

## Appendix — Sample Data & Onboarding (optional slide)

**Title**: "Works out of the box"

- The repo ships with **sample data** in `data/samples/` — a fictional user "Alex Rivera" at "Contoso" with realistic work items, meetings, emails, and a daily plan
- When you clone and run `npm run dev`, the dashboard renders immediately with this sample data
- Once you run the **Plan My Day** skill, your personal data replaces the samples
- Personal data files (`data/*.json`) are **gitignored** — only the samples are committed
- This means you can share the repo without exposing your calendar, emails, or work items

---

## Speaker Notes & Demo Tips

### During the live demo (if showing the app):
1. **Start with the Summary page** — show the greeting, agent analysis, and suggested flow. Point out the sparkle icon marking AI-generated content.
2. **Click a meeting recommendation** — show the tooltip with the AI's reasoning for recommend/skip.
3. **Click the Focus Reason card** — show the full reasoning paragraph in the side sheet. This is where the AI connects your task to specific meetings, people, and deadlines.
4. **Show the Weekly Overview chart** — point out past days dimmed, meeting hours per day, and how Wednesday (today) is the heaviest.
5. **Switch to the Dashboard page** — show the bento grid with KPI cards, work item distribution, pipeline chart.
6. **Show the terminal output** — if time permits, show what the skill outputs in the terminal when you say "plan my day".

### Key talking points for Q&A:
- **"How long did this take?"** — The core dashboard was built in a weekend. The skill iteration has been ongoing for ~2 weeks.
- **"Can I customize the priorities?"** — Yes, edit `SKILL.md`. The priority logic is in `prioritize.py`. Both are plain text files.
- **"Does it work with other ADO orgs?"** — Yes, just change `.env.local`. The skill is org-agnostic.
- **"What about privacy?"** — Everything runs locally. No cloud service, no telemetry. Data files are gitignored.
- **"Can I add more data sources?"** — Yes, any MCP tool can be added. The skill just needs to know how to query it and where to write the JSON.
