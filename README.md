# MyCockpit

A personal productivity dashboard that aggregates your work context from **M365**, **Azure DevOps**, and **GitHub** into a single bento-grid view. Powered by GitHub Copilot skills — it plans your day, ranks your priorities, and detects meeting conflicts automatically.

**Runs locally. Your data stays on your machine.**

---

## ✨ Features

- **AI-powered daily planning** — the "Plan My Day" skill analyzes your calendar, backlog, and inbox to produce a prioritized, time-blocked schedule
- **Meeting conflict detection** — automatically finds overlapping meetings and recommends which to attend
- **Priority ranking** — work items are ranked P0–P3 based on state, due dates, and sprint context
- **Multi-source aggregation** — pulls from Work IQ (M365 calendar + email), Azure DevOps (work items, PRs, pipelines), and GitHub (PRs, workflows, commits)
- **Sample data included** — works out of the box for demos and exploration

## 📸 Dashboard Pages

| Page | Route | What It Shows |
|------|-------|---------------|
| **Summary** | `/` | AI-generated daily plan, suggested flow, priority rankings, meeting recommendations, weekly overview |
| **Work Items** | `/workitems` | ADO backlog with state, type, iteration, and priority badges |
| **Meetings** | `/meetings` | Today's calendar with conflict zones and attend/skip recommendations |
| **GitHub** | `/github` | Open PRs, failing workflows, recent commits |

## 🚀 Quick Start

```bash
# Clone and install
git clone https://github.com/rpinheiro_microsoft/MyMSDashboard.git
cd MyMSDashboard
npm install

# Start the dashboard (works immediately with sample data!)
npm run dev

# Open http://localhost:3000
```

That's it — the dashboard renders with sample data for a fictional user so you can explore the UI immediately.

## 🔌 Connect Your Own Data

To see your real calendar, work items, and emails:

### 1. Configure your identity

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
ADO_ORGANIZATION=YourOrg          # e.g., IdentityDivision
ADO_PROJECT=YourProject            # e.g., Engineering
GITHUB_USERNAME=your_username      # e.g., rpinheiro_microsoft
```

### 2. Refresh dashboard data

Open `.github/prompts/refresh-dashboard.prompt.md` in VS Code and run it with GitHub Copilot. This fetches data from three MCP sources and writes JSON files to `data/`.

### 3. Plan your day

Say **"plan my day"** to Copilot (or invoke the `planning-my-day` skill). It will:
1. Fetch your calendar, ADO items, emails, and Teams messages
2. Run priority ranking and conflict detection
3. Generate a time-blocked daily plan with meeting recommendations
4. Write `data/hello.json` — the Summary page updates automatically

Once you run the refresh agent, your personal data replaces the samples. Personal data files (`data/*.json`) are gitignored — only the samples are committed.

## 🏗️ Architecture

```
data/
├── samples/          # Mock data (committed) — fallback for new users
├── hello.json        # AI-generated daily plan (gitignored)
├── ado.json          # ADO work items, PRs, pipelines (gitignored)
├── workiq.json       # Calendar meetings + emails (gitignored)
└── github.json       # GitHub PRs, workflows, commits (gitignored)

.github/
├── prompts/
│   └── refresh-dashboard.prompt.md   # Copilot prompt to fetch fresh data
└── skills/
    └── planning-my-day/              # AI skill for daily planning
        ├── SKILL.md                  # Skill instructions
        ├── scripts/prioritize.py     # Deterministic priority ranking
        ├── scripts/validate_output.py
        └── references/output-schema.json

app/                  # Next.js App Router pages
├── page.tsx          # → redirects to /summary
├── summary/          # AI daily plan + bento grid
├── workitems/        # ADO backlog view
├── meetings/         # Calendar view
└── github/           # GitHub activity view

lib/data.ts           # Data loader (personal files → sample fallback)
types/                # TypeScript interfaces for all data contracts
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict mode) |
| UI | React 19 + shadcn/ui + Tailwind CSS 4 |
| Icons | Phosphor Icons |
| Data | Local JSON files (no database) |
| AI | GitHub Copilot skills + MCP tools |

## 💻 Development

```bash
npm run dev        # Start dev server (Turbopack)
npm run build      # Production build
npm run typecheck  # Type-check all files
npm run lint       # ESLint
npm run format     # Prettier
```

## 📝 How Data Flows

1. **Refresh agent** (`.github/prompts/refresh-dashboard.prompt.md`) fetches raw data from MCP sources → writes `ado.json`, `workiq.json`, `github.json`
2. **Plan My Day skill** (`.github/skills/planning-my-day/`) analyzes the raw data → writes `hello.json` with AI-generated plan
3. **Dashboard** (`lib/data.ts`) reads JSON files from `data/`, falling back to `data/samples/` if personal files don't exist
4. **UI** renders the data — no client-side fetching, no API routes, pure server components reading local files
