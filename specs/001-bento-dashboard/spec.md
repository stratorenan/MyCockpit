# Feature Specification: Bento Dashboard

**Feature Branch**: `001-bento-dashboard`
**Created**: 2026-05-09
**Status**: Draft
**Input**: User description: "Full MyMSDashboard feature — all four dashboard sections in a single bento grid layout"

## User Scenarios & Testing

### User Story 1 — Morning Dashboard Load (Priority: P1)

A user opens `localhost:3000` in the morning and immediately sees
all four dashboard sections in a bento grid layout. Each section
loads its data independently, showing skeleton placeholders while
fetching. Within seconds the user has a complete picture of
today's meetings, emails, work items, PRs, and pipeline status —
all without navigating between pages.

**Why this priority**: This is the entire product. Without data
loading into visible widgets, the dashboard delivers zero value.

**Independent Test**: Open the dashboard in a browser at 1280px+
width. All four sections render with real data from their
respective sources. Clicking any item opens the correct external
URL (Outlook, ADO, GitHub).

**Acceptance Scenarios**:

1. **Given** the dashboard loads for the first time, **When** all
   data sources are reachable, **Then** all four sections display
   real data within their cards, a header bar shows the dashboard
   title and a "last updated" timestamp, and no section crashes
   regardless of another section's state.

2. **Given** one data source (e.g., ADO) is unreachable, **When**
   the dashboard loads, **Then** the ADO Overview section shows a
   user-friendly error message while the other three sections
   render normally with their data.

3. **Given** the dashboard is open, **When** the user clicks any
   listed item (meeting, email, work item, PR, commit), **Then**
   a new browser tab opens to the correct external URL for that
   item.

4. **Given** the dashboard is loaded, **When** the user views it
   on a screen 1280px or wider, **Then** all four sections are
   visible simultaneously in a bento grid without scrolling the
   main content area.

---

### User Story 2 — Auto & Manual Refresh (Priority: P2)

The dashboard keeps data fresh without the user needing to
manually reload the page. Every 5 minutes all widgets
automatically re-fetch their data. A manual refresh button in the
header lets the user force an immediate refresh of all widgets at
once. The header timestamp updates to reflect the latest fetch.

**Why this priority**: Stale data defeats the dashboard's purpose.
Auto-refresh ensures the morning view stays accurate through the
workday. Manual refresh gives immediate control.

**Independent Test**: Load the dashboard, note the timestamp, wait
5 minutes (or simulate), verify data re-fetches and timestamp
updates. Click the manual refresh button, verify all widgets show
loading skeletons briefly and the timestamp updates immediately.

**Acceptance Scenarios**:

1. **Given** the dashboard has been open for 5 minutes, **When**
   the auto-refresh interval fires, **Then** all four widgets
   re-fetch their data, each shows a loading skeleton during the
   fetch, and the header timestamp updates to the current time.

2. **Given** the dashboard is displaying data, **When** the user
   clicks the manual refresh button, **Then** all widgets
   immediately begin re-fetching, show loading skeletons, and the
   header timestamp updates upon completion.

3. **Given** a refresh is already in progress, **When** the user
   clicks the manual refresh button again, **Then** the duplicate
   request is ignored (no double-fetch).

---

### User Story 3 — User Configuration via Environment (Priority: P2)

A colleague clones the repo, copies `.env.example` to
`.env.local`, fills in their own ADO organization, ADO project,
and GitHub username, runs `npm run dev`, and sees their personal
dashboard data. No code changes are required.

**Why this priority**: The dashboard must be shareable. Without
per-user configuration, colleagues would have to fork and edit
source code to use their own data.

**Independent Test**: Clone the repo, copy `.env.example` to
`.env.local`, fill in valid values, run `npm run dev`. The
dashboard loads showing data scoped to the configured user.

**Acceptance Scenarios**:

1. **Given** a user has copied `.env.example` to `.env.local` and
   filled in `ADO_ORGANIZATION`, `ADO_PROJECT`, and
   `GITHUB_USERNAME`, **When** they run `npm run dev`, **Then**
   the dashboard loads and shows data specific to their
   configured identity.

2. **Given** the `data/` JSON files do not exist (refresh agent
   has not been run), **When** the dashboard loads, **Then** each
   widget shows a clear message (e.g., "Run the refresh agent to
   load data") instead of crashing.

3. **Given** `.env.local` values change, **When** the user
   restarts the dev server, **Then** the dashboard uses the
   updated values.

---

### User Story 4 — Dark/Light Theme Toggle (Priority: P3)

The dashboard defaults to dark mode. A toggle in the header lets
the user switch between dark and light themes. The preference
persists across page reloads (via next-themes local storage).

**Why this priority**: Visual comfort matters but is not core
functionality. Dark mode is the default; the toggle is a polish
feature.

**Independent Test**: Load the dashboard — it renders in dark
mode. Click the theme toggle — it switches to light mode. Reload
the page — light mode persists.

**Acceptance Scenarios**:

1. **Given** a fresh first visit, **When** the dashboard loads,
   **Then** it renders in dark mode.

2. **Given** the dashboard is in dark mode, **When** the user
   clicks the theme toggle, **Then** the entire dashboard
   switches to light mode without a page reload.

3. **Given** the user switched to light mode, **When** they
   reload the page, **Then** light mode is preserved.

---

### Edge Cases

- What happens when the user's machine has no internet connection?
  All four widgets show their error states simultaneously; the
  header still renders with the title and a stale timestamp.
- What happens when a data source returns an empty result set
  (e.g., no meetings today)? The widget shows an empty-state
  message (e.g., "No meetings today") rather than a blank card.
- What happens when the auto-refresh fires while a manual refresh
  is still in progress? The auto-refresh is skipped; the manual
  refresh takes precedence.
- What happens when the refresh agent was run with invalid
  configuration (e.g., nonexistent ADO org)? The JSON files may
  contain empty arrays or be missing entirely. The widget shows
  an empty state or "Run the refresh agent" message — no raw
  error details are exposed.

## Clarifications

### Session 2026-05-09

- Q: How should email overlap between Today's Focus and Comms Snapshot be handled? → A: Deduplicate — emails shown in Today's Focus are excluded from Comms Snapshot.
- Q: What timeout should apply per widget before showing an error state? → A: 15 seconds per widget.
- Q: How should Today's Focus handle partial source failures? → A: Partial results — each sub-section (meetings, emails, work items) errors independently.

### Analysis Remediation 2026-05-09

- FR-002: Updated from "Server Actions or Route Handlers" to "server-side JSON file reads" (aligns with plan.md JSON data layer)
- FR-009: Clarified env vars are for the refresh agent, not the dashboard app
- FR-014: Removed — local file reads don't need 15-second timeouts
- FR-102: Clarified sort order — important first, then by recency
- SC-001: Updated from 15s to 2s threshold (local file reads)
- SC-004: Reframed — dashboard re-reads JSON files every 5 min; data freshness depends on agent refresh
- US3-AS2: Changed from "missing env var" error to "run the refresh agent" message
- Edge case 4: Changed from "API error" to "empty state or run refresh agent"
- Assumptions: Split into Dashboard vs. Refresh Agent sections

## Requirements

### Functional Requirements

- **FR-001**: The dashboard MUST display all four sections
  (Today's Focus, ADO Overview, GitHub Activity, Comms Snapshot)
  in a bento grid layout on a single page.
- **FR-002**: Each widget MUST receive its data via server-side
  JSON file reads (from `data/` directory) — no client-side data
  fetching. The dashboard does not call MCP or external APIs
  directly.
- **FR-003**: Each widget MUST show a loading skeleton (using
  shadcn/ui Skeleton) while its data is being fetched.
- **FR-004**: Each widget MUST display a user-friendly error
  message when its data source is unreachable, without crashing
  the page or affecting other widgets. For widgets that pull
  from multiple sources (e.g., Today's Focus uses both Work IQ
  and ADO), each sub-section MUST handle errors independently —
  a failure in one source MUST NOT prevent the other source's
  data from rendering.
- **FR-005**: The header bar MUST display the dashboard title, a
  "last updated" timestamp, a manual refresh button, and a
  dark/light theme toggle.
- **FR-006**: All widgets MUST auto-refresh every 5 minutes.
- **FR-007**: The manual refresh button MUST trigger an immediate
  re-fetch of all widgets simultaneously and update the header
  timestamp.
- **FR-008**: Duplicate refresh requests (manual during auto, or
  double-click) MUST be suppressed.
- **FR-009**: User-specific configuration values (ADO_ORGANIZATION,
  ADO_PROJECT, GITHUB_USERNAME) MUST be documented in
  `.env.example` for use by the refresh agent. The dashboard
  itself does not read these variables — it reads JSON files
  produced by the agent.
- **FR-010**: A `.env.example` file MUST be provided with
  placeholder values and inline comments explaining each variable.
- **FR-011**: The README MUST include setup instructions covering
  `.env.local` configuration, `npm install`, and `npm run dev`.
- **FR-012**: The dashboard MUST default to dark mode and support
  a light/dark toggle via next-themes.
- **FR-013**: The bento grid layout MUST display all four sections
  simultaneously at viewport widths of 1280px and above.

#### Today's Focus (FR-1xx)

- **FR-101**: MUST display the next 3 upcoming meetings today
  (title, time, attendee count) sourced from Work IQ.
- **FR-102**: MUST display the top 5 emails sorted by importance
  first (flagged emails float to top), then by recency
  (receivedAt descending). Displays sender, subject, and preview
  snippet, sourced from Work IQ.
- **FR-103**: MUST display work items due today or overdue that
  are assigned to the current user, sourced from ADO.
- **FR-104**: Meetings and emails MUST link to Outlook web. Work
  items MUST link to their ADO web URL.

#### ADO Overview (FR-2xx)

- **FR-201**: MUST display up to 10 active work items assigned to
  the current user (title, state, type, iteration) from ADO.
- **FR-202**: MUST display PRs awaiting the current user's review
  with a count badge and a list (title, author, repo) from ADO.
- **FR-203**: MUST display active PRs created by the current user
  with a count and a list (title, status, repo) from ADO.
- **FR-204**: MUST display the latest 5 pipeline/build runs
  triggered by the current user (pipeline name, status icon,
  duration) from ADO.
- **FR-205**: All ADO items MUST link directly to their ADO web
  URL.

#### GitHub Activity (FR-3xx)

- **FR-301**: MUST display up to 10 open PRs by the current user
  across repos (title, repo, status, review state) from GitHub.
- **FR-302**: MUST display failing workflow runs on the current
  user's recent PRs (workflow name, PR title, failure status)
  from GitHub.
- **FR-303**: MUST display the last 5 commits by the current user
  across repos (message, repo, date) from GitHub.
- **FR-304**: All GitHub items MUST link directly to their GitHub
  web URL.

#### Comms Snapshot (FR-4xx)

- **FR-401**: MUST display an unread email count and the top 5
  unread emails (sender, subject, time) from Work IQ,
  excluding any emails already shown in Today's Focus.
- **FR-402**: MUST display the next upcoming meeting (title, time,
  join link if available) from Work IQ.
- **FR-403**: MUST display up to 3 emails flagged as important
  from Work IQ, excluding any already shown in Today's Focus.
- **FR-404**: Emails and meetings MUST link to Outlook web.

### Key Entities

- **Meeting**: A calendar event for the current day. Key
  attributes: title, start time, end time, attendee count,
  Outlook web URL, join link (optional).
- **Email**: An email message from the user's inbox. Key
  attributes: sender name, subject, body preview, received time,
  is-read flag, is-important flag, Outlook web URL.
- **WorkItem**: An Azure DevOps work item. Key attributes: ID,
  title, state, type (Bug/Task/User Story), iteration path, due
  date, assigned-to, ADO web URL.
- **PullRequest (ADO)**: An ADO pull request. Key attributes: ID,
  title, author, repository name, status, ADO web URL.
- **PipelineRun**: An ADO pipeline execution. Key attributes:
  pipeline name, status (succeeded/failed/running), duration,
  triggered-by, ADO web URL.
- **PullRequest (GitHub)**: A GitHub pull request. Key attributes:
  number, title, repository, status, review state
  (approved/changes-requested/pending), GitHub web URL.
- **WorkflowRun**: A GitHub Actions workflow execution. Key
  attributes: workflow name, associated PR, conclusion
  (success/failure), GitHub web URL.
- **Commit**: A Git commit. Key attributes: SHA (abbreviated),
  message, repository, authored date, GitHub web URL.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A user opening the dashboard sees all four sections
  populated with data from JSON files (or an error/empty state
  for missing files) within 2 seconds of page load.
- **SC-002**: When any single data source is unavailable, the
  remaining three sections continue to display data — no
  full-page crash.
- **SC-003**: A new colleague can go from cloning the repo to
  seeing their personal dashboard in under 5 minutes by following
  the README instructions.
- **SC-004**: The dashboard re-reads JSON files from disk every
  5 minutes, ensuring any data refreshed by the agent is
  picked up within 5 minutes of the agent completing.
- **SC-005**: Every clickable item on the dashboard opens the
  correct external resource (Outlook, ADO, GitHub) in a new tab.
- **SC-006**: The dashboard is fully usable at viewport widths of
  1280px and above with all four sections visible simultaneously.
- **SC-007**: Theme preference (dark/light) persists across page
  reloads.

## Assumptions

### Dashboard (web app)

- The dashboard reads local JSON files from `data/` — it does not
  require network access or MCP servers at runtime.
- The dashboard works offline with the last-fetched data files.
- The dashboard is used on desktop browsers (Chrome, Edge, Safari)
  at 1280px+ viewport width. Tablet and mobile layouts are out of
  scope.
- next-themes is already installed and configured in the project.
- Phosphor icons are already configured in the project.
- shadcn/ui components (Card, Badge, Skeleton, Avatar, Table) are
  available or will be added via the shadcn CLI during
  implementation.

### Refresh Agent (Copilot prompt)

- Users have network access to Work IQ, ADO, and GitHub MCP
  servers from their development machine when running the refresh
  agent.
- MCP servers for Work IQ, ADO, and GitHub are configured and
  accessible on the user's localhost environment.
- Each user configures `ADO_ORGANIZATION`, `ADO_PROJECT`, and
  `GITHUB_USERNAME` in `.env.local` for the refresh agent to use.
- Each user has a single ADO organization and project they
  primarily work in. Multi-org support is out of scope.
- "Current user" for ADO is determined by the authenticated MCP
  connection, scoped by the configured ADO_ORGANIZATION and
  ADO_PROJECT. For GitHub, it is the configured GITHUB_USERNAME.
- Email and calendar data from Work IQ represents the
  authenticated user's mailbox — no delegation or shared mailbox
  support.
