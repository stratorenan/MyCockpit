# Contract: data/github.json

**Source**: GitHub MCP
**Writer**: Copilot refresh agent (`refresh-dashboard.prompt.md`)
**Reader**: GitHub Activity widget

## Schema

```json
{
  "fetchedAt": "2026-05-09T08:30:00.000Z",
  "data": {
    "pullRequests": [
      {
        "number": 42,
        "title": "Add caching layer for token validation",
        "repository": "microsoft/identity-service",
        "status": "open",
        "reviewState": "approved",
        "webUrl": "https://github.com/microsoft/identity-service/pull/42"
      }
    ],
    "workflowRuns": [
      {
        "id": 7890123,
        "workflowName": "CI Build",
        "prTitle": "Add caching layer for token validation",
        "conclusion": "failure",
        "webUrl": "https://github.com/microsoft/identity-service/actions/runs/7890123"
      }
    ],
    "commits": [
      {
        "sha": "a1b2c3d",
        "message": "fix: resolve race condition in token refresh",
        "repository": "microsoft/identity-service",
        "authoredAt": "2026-05-08T16:30:00.000Z",
        "webUrl": "https://github.com/microsoft/identity-service/commit/a1b2c3d"
      }
    ]
  }
}
```

## Field Specifications

### pullRequests[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| number | number | No | PR number |
| title | string | No | PR title |
| repository | string | No | Full name (owner/repo) |
| status | string | No | "open", "closed", or "merged" |
| reviewState | string | No | "approved", "changes_requested", "pending", or "none" |
| webUrl | URL string | No | GitHub web link |

### workflowRuns[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | number | No | Workflow run ID |
| workflowName | string | No | Workflow name |
| prTitle | string | Yes (null) | Associated PR title, null if not PR-triggered |
| conclusion | string | No | "success", "failure", "cancelled", or "skipped" |
| webUrl | URL string | No | GitHub web link |

### commits[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| sha | string | No | Abbreviated SHA (7 characters) |
| message | string | No | First line of commit message |
| repository | string | No | Full name (owner/repo) |
| authoredAt | ISO 8601 | No | Commit authored timestamp |
| webUrl | URL string | No | GitHub web link |

## Ordering

- `pullRequests`: Sorted by `number` descending (most recent first)
- `workflowRuns`: Sorted by `id` descending (most recent first), filtered to `conclusion === "failure"` only
- `commits`: Sorted by `authoredAt` descending (most recent first)
