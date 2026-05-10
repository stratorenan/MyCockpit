# MyMSDashboard

A personal productivity dashboard that aggregates your work context from M365, Azure DevOps, and GitHub into a single bento-grid view. Runs locally — your data stays on your machine.

## Quick Start

```bash
# 1. Clone the repo
git clone <repo-url>
cd MyMSDashboard

# 2. Install dependencies
npm install

# 3. Configure your identity
cp .env.example .env.local
# Edit .env.local with your values:
#   ADO_ORGANIZATION=IdentityDivision
#   ADO_PROJECT=Engineering
#   GITHUB_USERNAME=your_github_username

# 4. Refresh dashboard data
# Open .github/prompts/refresh-dashboard.prompt.md in VS Code
# and run it with GitHub Copilot — this fetches data from all 3
# MCP sources and writes JSON files to data/

# 5. Start the dashboard
npm run dev

# 6. Open http://localhost:3000
```

## Dashboard Sections

| Section | Data Source | What It Shows |
|---------|-----------|---------------|
| **Today's Focus** | Work IQ + ADO | Meetings, important emails, due work items |
| **ADO Overview** | ADO MCP | Work items, PR reviews, my PRs, pipelines |
| **GitHub Activity** | GitHub MCP | Open PRs, failing workflows, recent commits |
| **Comms Snapshot** | Work IQ | Unread emails, next meeting, important emails |

## Refreshing Data

The dashboard reads local JSON files from `data/`. To get fresh data:

1. Open `.github/prompts/refresh-dashboard.prompt.md` in VS Code
2. Run it with GitHub Copilot
3. The dashboard auto-reads new data every 5 minutes, or click the refresh button

## Tech Stack

- **Next.js 16** (App Router, Turbopack)
- **React 19** with TypeScript (strict mode)
- **shadcn/ui** + Tailwind CSS 4
- **Phosphor Icons**

## Development

```bash
npm run dev        # Start dev server
npm run typecheck  # Type-check all files
npm run lint       # Lint
npm run format     # Format with Prettier
```
