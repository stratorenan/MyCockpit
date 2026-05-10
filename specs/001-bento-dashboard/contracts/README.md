# JSON Data File Contracts

The dashboard reads three JSON files from the `data/` directory.
These files are written by the Copilot refresh agent and consumed
by the dashboard's server components via `fs.readFile`.

## Common Envelope

Every JSON file follows the same envelope structure:

```json
{
  "fetchedAt": "2026-05-09T08:30:00.000Z",
  "data": { /* source-specific payload */ }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `fetchedAt` | ISO 8601 string | When the refresh agent last fetched this data |
| `data` | Object | Source-specific payload (see individual contracts below) |

## File Index

| File | Source | Contract |
|------|--------|----------|
| `data/workiq.json` | [workiq.json](workiq.json.md) | Work IQ (meetings + emails) |
| `data/ado.json` | [ado.json](ado.json.md) | Azure DevOps (work items, PRs, pipelines) |
| `data/github.json` | [github.json](github.json.md) | GitHub (PRs, workflows, commits) |

## Error Handling

- **File not found**: Dashboard shows "Run the refresh agent to
  load data" in the affected widget(s).
- **Invalid JSON**: Dashboard shows "Data file is corrupted —
  re-run the refresh agent" in the affected widget(s).
- **Missing fields**: TypeScript types enforce required fields at
  compile time. Runtime validation is not required — the refresh
  agent is trusted to produce valid output.
