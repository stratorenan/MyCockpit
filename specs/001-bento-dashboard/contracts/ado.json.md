# Contract: data/ado.json

**Source**: ADO MCP (Azure DevOps)
**Writer**: Copilot refresh agent (`refresh-dashboard.prompt.md`)
**Reader**: Today's Focus widget (work items due today), ADO Overview widget

## Schema

```json
{
  "fetchedAt": "2026-05-09T08:30:00.000Z",
  "data": {
    "workItems": [
      {
        "id": 12345,
        "title": "Fix login redirect loop",
        "description": "Users are stuck in an infinite redirect loop when attempting to sign in with expired sessions. Investigate the token refresh flow and fix the redirect handler.",
        "state": "Active",
        "type": "Bug",
        "iterationPath": "Engineering\\2026-Q2\\Sprint 10",
        "dueDate": "2026-05-09",
        "assignedTo": "Renan Rios",
        "webUrl": "https://dev.azure.com/IdentityDivision/Engineering/_workitems/edit/12345",
        "parentId": null
      }
    ],
    "reviewPullRequests": [
      {
        "id": 9876,
        "title": "Add retry logic to token refresh",
        "author": "Jane Smith",
        "repositoryName": "identity-service",
        "status": "active",
        "webUrl": "https://dev.azure.com/IdentityDivision/Engineering/_git/identity-service/pullrequest/9876"
      }
    ],
    "createdPullRequests": [
      {
        "id": 9880,
        "title": "Update dependency versions",
        "author": "Renan Rios",
        "repositoryName": "identity-service",
        "status": "active",
        "webUrl": "https://dev.azure.com/IdentityDivision/Engineering/_git/identity-service/pullrequest/9880"
      }
    ],
    "pipelineRuns": [
      {
        "id": 55001,
        "pipelineName": "identity-service-ci",
        "status": "succeeded",
        "duration": "2m 30s",
        "triggeredBy": "Renan Rios",
        "webUrl": "https://dev.azure.com/IdentityDivision/Engineering/_build/results?buildId=55001"
      }
    ]
  }
}
```

## Field Specifications

### workItems[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | number | No | ADO work item ID |
| title | string | No | Work item title |
| description | string | Yes ("") | Plain text summary of the work item (max 500 chars) |
| fullDescription | string | Yes (null) | Raw HTML from System.Description, rendered in the work item drawer |
| state | string | No | e.g., "New", "Active", "Resolved", "Closed" |
| type | string | No | e.g., "Bug", "Task", "User Story", "Feature" |
| iterationPath | string | No | Full iteration path |
| dueDate | ISO 8601 date string | Yes (null) | Due date, null if not set |
| assignedTo | string | No | Assigned user display name |
| webUrl | URL string | No | ADO web link |
| parentId | number | Yes (null) | ID of the parent work item from `System.LinkTypes.Hierarchy-Reverse`. Only set when the parent is also present in this `workItems[]` list; null otherwise. Used by the Work Items page to group child tasks under their PBI. |

### reviewPullRequests[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | number | No | ADO PR ID |
| title | string | No | PR title |
| author | string | No | Author display name |
| repositoryName | string | No | Repository name |
| status | string | No | "active", "completed", or "abandoned" |
| webUrl | URL string | No | ADO web link |

### createdPullRequests[]

Same schema as `reviewPullRequests[]`.

### pipelineRuns[]

| Field | Type | Nullable | Notes |
|-------|------|----------|-------|
| id | number | No | Pipeline run ID |
| pipelineName | string | No | Pipeline display name |
| status | string | No | "succeeded", "failed", "running", or "canceled" |
| duration | string | No | Human-readable (e.g., "2m 30s") |
| triggeredBy | string | No | User who triggered the run |
| webUrl | URL string | No | ADO web link |

## Ordering

- `workItems`: Sorted by `dueDate` ascending (null last), then by `id`
- `reviewPullRequests`: Sorted by `id` descending (most recent first)
- `createdPullRequests`: Sorted by `id` descending
- `pipelineRuns`: Sorted by `id` descending (most recent first)
