# Data Model: Bento Dashboard

**Feature**: `001-bento-dashboard`
**Date**: 2026-05-09
**Source**: [spec.md](spec.md) Key Entities + [research.md](research.md) R1, R4

## Shared Types

### DataFile\<T\>

Wrapper for all JSON data files. Every file written by the refresh
agent includes a `fetchedAt` timestamp.

| Field | Type | Description |
|-------|------|-------------|
| fetchedAt | `string` (ISO 8601) | When the data was last fetched by the refresh agent |
| data | `T` | The payload — specific to each data source |

### DataResult\<T\>

Discriminated union returned by data reading utilities.

| Variant | Fields | Description |
|---------|--------|-------------|
| ok | `status: 'ok'`, `data: T`, `fetchedAt: string` | File read and parsed successfully |
| error | `status: 'error'`, `message: string` | File missing, unreadable, or invalid JSON |

---

## Work IQ Entities (types/workiq.ts)

### WorkIQData

Top-level payload in `data/workiq.json`.

| Field | Type | Description |
|-------|------|-------------|
| meetings | `Meeting[]` | Calendar events for today |
| emails | `Email[]` | Recent inbox emails |

### Meeting

A calendar event for the current day.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | `string` | ✅ | Unique identifier |
| title | `string` | ✅ | Event title |
| startTime | `string` (ISO 8601) | ✅ | Start time |
| endTime | `string` (ISO 8601) | ✅ | End time |
| attendeeCount | `number` | ✅ | Number of attendees |
| webUrl | `string` (URL) | ✅ | Outlook web URL |
| joinLink | `string \| null` (URL) | ✅ | Teams/Zoom join link, null if unavailable |

### Email

An email message from the user's inbox.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | `string` | ✅ | Unique identifier (used for dedup) |
| senderName | `string` | ✅ | Display name of sender |
| subject | `string` | ✅ | Email subject line |
| bodyPreview | `string` | ✅ | Truncated body preview |
| receivedAt | `string` (ISO 8601) | ✅ | When the email was received |
| isRead | `boolean` | ✅ | Whether the email has been read |
| isImportant | `boolean` | ✅ | Whether the email is flagged as important |
| webUrl | `string` (URL) | ✅ | Outlook web URL |

**Deduplication**: Emails selected for Today's Focus (top 5
recent/important) are excluded from Comms Snapshot by filtering
on `id`. See [research.md](research.md) R4.

---

## ADO Entities (types/ado.ts)

### AdoData

Top-level payload in `data/ado.json`.

| Field | Type | Description |
|-------|------|-------------|
| workItems | `WorkItem[]` | Active work items assigned to current user |
| reviewPullRequests | `AdoPullRequest[]` | PRs awaiting current user's review |
| createdPullRequests | `AdoPullRequest[]` | PRs created by current user |
| pipelineRuns | `PipelineRun[]` | Recent pipeline/build runs |

### WorkItem

An Azure DevOps work item.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | `number` | ✅ | ADO work item ID |
| title | `string` | ✅ | Work item title |
| state | `string` | ✅ | Current state (e.g., "Active", "New") |
| type | `'Bug' \| 'Task' \| 'User Story' \| 'Feature' \| string` | ✅ | Work item type |
| iterationPath | `string` | ✅ | Iteration path |
| dueDate | `string \| null` (ISO 8601) | ✅ | Due date, null if not set |
| assignedTo | `string` | ✅ | Assigned user display name |
| webUrl | `string` (URL) | ✅ | ADO web URL |

### AdoPullRequest

An Azure DevOps pull request.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | `number` | ✅ | ADO PR ID |
| title | `string` | ✅ | PR title |
| author | `string` | ✅ | Author display name |
| repositoryName | `string` | ✅ | Repository name |
| status | `'active' \| 'completed' \| 'abandoned'` | ✅ | PR status |
| webUrl | `string` (URL) | ✅ | ADO web URL |

### PipelineRun

An Azure DevOps pipeline execution.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | `number` | ✅ | Pipeline run ID |
| pipelineName | `string` | ✅ | Pipeline name |
| status | `'succeeded' \| 'failed' \| 'running' \| 'canceled'` | ✅ | Run status |
| duration | `string` | ✅ | Human-readable duration (e.g., "2m 30s") |
| triggeredBy | `string` | ✅ | User who triggered the run |
| webUrl | `string` (URL) | ✅ | ADO web URL |

---

## GitHub Entities (types/github.ts)

### GitHubData

Top-level payload in `data/github.json`.

| Field | Type | Description |
|-------|------|-------------|
| pullRequests | `GitHubPullRequest[]` | Open PRs by current user |
| workflowRuns | `WorkflowRun[]` | Failing workflow runs |
| commits | `Commit[]` | Recent commits by current user |

### GitHubPullRequest

A GitHub pull request.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| number | `number` | ✅ | PR number |
| title | `string` | ✅ | PR title |
| repository | `string` | ✅ | Repository full name (owner/repo) |
| status | `'open' \| 'closed' \| 'merged'` | ✅ | PR status |
| reviewState | `'approved' \| 'changes_requested' \| 'pending' \| 'none'` | ✅ | Review state |
| webUrl | `string` (URL) | ✅ | GitHub web URL |

### WorkflowRun

A GitHub Actions workflow execution.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | `number` | ✅ | Workflow run ID |
| workflowName | `string` | ✅ | Workflow name |
| prTitle | `string \| null` | ✅ | Associated PR title, null if not PR-triggered |
| conclusion | `'success' \| 'failure' \| 'cancelled' \| 'skipped'` | ✅ | Run conclusion |
| webUrl | `string` (URL) | ✅ | GitHub web URL |

### Commit

A Git commit.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| sha | `string` | ✅ | Abbreviated SHA (7 chars) |
| message | `string` | ✅ | Commit message (first line) |
| repository | `string` | ✅ | Repository full name (owner/repo) |
| authoredAt | `string` (ISO 8601) | ✅ | Commit authored date |
| webUrl | `string` (URL) | ✅ | GitHub web URL |

---

## Dashboard Types (types/dashboard.ts)

### Shared utility types used across the dashboard.

| Type | Definition | Description |
|------|------------|-------------|
| `DataFile<T>` | `{ fetchedAt: string; data: T }` | JSON file wrapper |
| `DataResult<T>` | `{ status: 'ok'; data: T; fetchedAt: string } \| { status: 'error'; message: string }` | Discriminated union for data reading |

---

## Relationships

```
workiq.json (DataFile<WorkIQData>)
├── meetings[] ──→ Today's Focus (next 3)
├── emails[] ──→ Today's Focus (top 5 recent/important)
│                  ↓ (IDs collected)
│              Comms Snapshot (top 5 unread, excluding Today's Focus IDs)
│              Comms Snapshot (top 3 important, excluding Today's Focus IDs)
└── meetings[] ──→ Comms Snapshot (next upcoming)

ado.json (DataFile<AdoData>)
├── workItems[] ──→ Today's Focus (due today/overdue only)
├── workItems[] ──→ ADO Overview (top 10 active)
├── reviewPullRequests[] ──→ ADO Overview
├── createdPullRequests[] ──→ ADO Overview
└── pipelineRuns[] ──→ ADO Overview (latest 5)

github.json (DataFile<GitHubData>)
├── pullRequests[] ──→ GitHub Activity (top 10 open)
├── workflowRuns[] ──→ GitHub Activity (failing only)
└── commits[] ──→ GitHub Activity (last 5)
```
