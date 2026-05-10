# Quickstart: Bento Dashboard

**Feature**: `001-bento-dashboard`

## Prerequisites

- Node.js 18+ installed
- MCP servers configured (Work IQ, ADO, GitHub) for data refresh
- VS Code with GitHub Copilot (for running the refresh agent)

## Setup

```bash
# 1. Clone the repo
git clone <repo-url>
cd MyMSDashboard

# 2. Install dependencies
npm install

# 3. Create your .env.local (used by the refresh agent)
cp .env.example .env.local
# Edit .env.local with your values:
#   ADO_ORGANIZATION=IdentityDivision
#   ADO_PROJECT=Engineering
#   GITHUB_USERNAME=your_github_username

# 4. Refresh dashboard data (run the Copilot agent prompt)
# In VS Code, open .github/prompts/refresh-dashboard.prompt.md
# and run it with Copilot — this fetches data from all 3 MCP
# sources and writes JSON files to data/

# 5. Start the dashboard
npm run dev

# 6. Open http://localhost:3000
```

## Verify It Works

1. **All 4 sections visible**: The bento grid shows Today's Focus
   (top-left), ADO Overview (top-right), GitHub Activity
   (bottom-left), Comms Snapshot (bottom-right).

2. **Data loaded**: Each section shows real data from the JSON
   files. If no data files exist, sections show "Run the refresh
   agent to load data."

3. **Links work**: Click any item — it opens in a new tab to the
   correct external URL (Outlook, ADO, or GitHub).

4. **Theme toggle**: Click the sun/moon icon in the header to
   switch between dark and light mode.

5. **Manual refresh**: Click the refresh button in the header —
   all widgets reload from the JSON files.

## File Structure After Setup

```
data/                          # gitignored, your data
├── workiq.json                # Emails + meetings
├── ado.json                   # Work items + PRs + pipelines
└── github.json                # PRs + workflows + commits

.env.local                     # gitignored, your config
```

## Refresh Data

Run the Copilot agent prompt whenever you want fresh data:

1. Open `.github/prompts/refresh-dashboard.prompt.md` in VS Code
2. Run it with GitHub Copilot
3. The dashboard auto-reads new data on next poll (every 5 min)
   or immediately if you click the manual refresh button

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| "Run the refresh agent to load data" | No JSON files in `data/` | Run the refresh agent prompt |
| "Data file is corrupted" | Invalid JSON in `data/` | Delete the file and re-run the refresh agent |
| Stale timestamp in header | Data hasn't been refreshed | Run the refresh agent or click manual refresh |
| Missing items | MCP server not configured | Check MCP server configuration for the affected source |
