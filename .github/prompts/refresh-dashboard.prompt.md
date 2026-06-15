---
description: "Refresh MyCockpit data files from MCP sources"
---

# Refresh Dashboard Data

Read the environment variables from `.env.local` at the project root to get:
- `ADO_ORGANIZATION` — the Azure DevOps organization name
- `ADO_PROJECT` — the Azure DevOps project name
- `GITHUB_USERNAME` — the GitHub username

Then fetch data from the three MCP sources and write JSON files to the `data/` directory.
Each file MUST include a top-level `fetchedAt` field with the current ISO 8601 timestamp.

## 1. Work IQ Data → `data/workiq.json`

Use the Work IQ MCP (`ask_work_iq`) to fetch:

- **Meetings**: Ask "What are my meetings today?" — extract each meeting's title, start time, end time, attendee count, and Outlook web URL. Include the Teams join link if available.
- **Emails**: Ask "What are my most recent and important emails?" — extract each email's sender name, subject, body preview, received time, read status, importance flag, and Outlook web URL. Get at least 10 emails.

Write to `data/workiq.json` matching this schema:
```json
{
  "fetchedAt": "<current ISO timestamp>",
  "data": {
    "meetings": [{ "id", "title", "startTime", "endTime", "attendeeCount", "webUrl", "joinLink" }],
    "emails": [{ "id", "senderName", "subject", "bodyPreview", "receivedAt", "isRead", "isImportant", "webUrl" }]
  }
}
```

Sort meetings by `startTime` ascending. Sort emails by `receivedAt` descending.

## 2. ADO Data → `data/ado.json`

Use the ADO MCP tools to fetch (scoped to `ADO_ORGANIZATION` / `ADO_PROJECT`):

- **Work Items**: Use `wit_my_work_items` to get active work items assigned to me. Include id, title, state, type, iterationPath, dueDate, assignedTo, and the ADO web URL.
  - **Parent links**: After getting the work item IDs, call `wit_get_work_items_batch_by_ids` with `fields: ["System.Parent"]` to read each item's parent. For each item set `parentId` to `System.Parent` **only if** that parent ID is also present in this `workItems[]` list (so the UI can group children under their visible PBI). Otherwise set `parentId: null`. This powers the parent/child grouping on the Work Items page.
- **Review PRs**: Use `repo_list_pull_requests_by_repo_or_project` with `i_am_reviewer: true` to get PRs awaiting my review. Include id, title, author, repositoryName, status, and web URL.
- **My PRs**: Use `repo_list_pull_requests_by_repo_or_project` with `created_by_me: true` to get my active PRs. Include id, title, author, repositoryName, status, and web URL.
- **Pipeline Runs**: Use `pipelines_get_builds` to get recent builds. Include id, pipelineName, status, duration, triggeredBy, and web URL. Limit to 5 most recent.

Write to `data/ado.json` matching this schema:
```json
{
  "fetchedAt": "<current ISO timestamp>",
  "data": {
    "workItems": [{ "id", "title", "state", "type", "iterationPath", "dueDate", "assignedTo", "webUrl", "parentId" }],
    "reviewPullRequests": [{ "id", "title", "author", "repositoryName", "status", "webUrl" }],
    "createdPullRequests": [{ "id", "title", "author", "repositoryName", "status", "webUrl" }],
    "pipelineRuns": [{ "id", "pipelineName", "status", "duration", "triggeredBy", "webUrl" }]
  }
}
```

## 3. GitHub Data → `data/github.json`

Use the GitHub MCP tools to fetch (for `GITHUB_USERNAME`):

- **Pull Requests**: Use `search_pull_requests` with query `author:GITHUB_USERNAME is:open` to get open PRs. Include number, title, repository, status, reviewState, and web URL. Limit to 10.
- **Workflow Runs**: For each open PR's repository, use `actions_list` to check for failing workflow runs. Include id, workflowName, prTitle, conclusion, and web URL. Only include failures.
- **Commits**: Use `list_commits` with author filter for the user's recent commits across repos. Include sha (first 7 chars), message (first line), repository, authoredAt, and web URL. Limit to 5.

Write to `data/github.json` matching this schema:
```json
{
  "fetchedAt": "<current ISO timestamp>",
  "data": {
    "pullRequests": [{ "number", "title", "repository", "status", "reviewState", "webUrl" }],
    "workflowRuns": [{ "id", "workflowName", "prTitle", "conclusion", "webUrl" }],
    "commits": [{ "sha", "message", "repository", "authoredAt", "webUrl" }]
  }
}
```

## Important

- Write all three JSON files even if some sources return empty data — use empty arrays.
- Do NOT ask the user for confirmation between steps — fetch all three sources and write all files.
- If a source fails, write the file with empty arrays and note the error in a comment.
- All timestamps must be ISO 8601 format.
