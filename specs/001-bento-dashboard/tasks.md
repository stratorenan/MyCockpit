# Tasks: Bento Dashboard

**Input**: Design documents from `/specs/001-bento-dashboard/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Not included — tests were not requested for this feature.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Next.js App Router: `app/`, `components/`, `lib/`, `types/` at repository root
- Paths reference the plan.md project structure

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, shadcn/ui component installation, and data directory setup

- [x] T001 Install shadcn/ui components: Card, Badge, Skeleton, Avatar, Table, Separator, Tooltip via `npx shadcn@latest add card badge skeleton avatar table separator tooltip`
- [x] T002 [P] Add `data/` to `.gitignore` and create `data/.gitkeep` placeholder
- [x] T003 [P] Create sample JSON fixture files for development in `data/workiq.json`, `data/ado.json`, `data/github.json` matching contracts/ schemas with realistic sample data

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Type definitions and data reading utilities that ALL widgets depend on

**⚠️ CRITICAL**: No widget work can begin until this phase is complete

- [x] T004 [P] Create shared dashboard types (`DataFile<T>`, `DataResult<T>`) in `types/dashboard.ts` per data-model.md
- [x] T005 [P] Create Work IQ type interfaces (`WorkIQData`, `Meeting`, `Email`) in `types/workiq.ts` per data-model.md
- [x] T006 [P] Create ADO type interfaces (`AdoData`, `WorkItem`, `AdoPullRequest`, `PipelineRun`) in `types/ado.ts` per data-model.md
- [x] T007 [P] Create GitHub type interfaces (`GitHubData`, `GitHubPullRequest`, `WorkflowRun`, `Commit`) in `types/github.ts` per data-model.md
- [x] T008 Create JSON file reading utility functions (`readWorkIQData`, `readAdoData`, `readGitHubData`) in `lib/data.ts` using `fs.readFile` with `DataResult<T>` return type per research.md R1 — handle file-not-found and invalid JSON errors gracefully
- [x] T008b [P] Create loading skeleton components for each widget type in `components/widgets/widget-skeleton.tsx` — Card + Skeleton layout matching each widget's structure per FR-003. Used by `<Suspense>` fallbacks in T016

**Checkpoint**: Types, data layer, and skeleton components ready — widget implementation can begin

---

## Phase 3: User Story 1 — Morning Dashboard Load (Priority: P1) 🎯 MVP

**Goal**: All four dashboard sections visible in a bento grid with real data from JSON files, clickable links to external URLs

**Independent Test**: Open `localhost:3000` at 1280px+ width. All four sections render data from `data/*.json`. Clicking any item opens the correct external URL.

> **Constitution Note (Principle II)**: `page.tsx` reads `workiq.json` once and passes pre-filtered props to widgets for email deduplication (research.md R4). This is a justified deviation from "each widget owns its own data fetching" — it avoids cross-widget mutable state (which Principle II also forbids).

### Layout & Shell

- [x] T009 Update `components/theme-provider.tsx` to change `defaultTheme` from `"system"` to `"dark"` per research.md R5
- [x] T010 Create dashboard header component in `components/dashboard-header.tsx` with title "MyMSDashboard", "last updated" timestamp display (accepts `fetchedAt` prop), placeholder slots for refresh button and theme toggle
- [x] T011 Replace `app/page.tsx` with bento grid layout: import header + four widget placeholders in a `grid grid-cols-1 lg:grid-cols-2 gap-4` layout per research.md R2. Page reads all three JSON files once, selects Today's Focus emails (top 5 recent/important), computes excluded IDs, and passes pre-filtered data as props per research.md R4

### Widget Implementation

- [x] T012 [P] [US1] Create Today's Focus widget in `components/widgets/todays-focus.tsx` — accepts meetings, emails, and work items as props. Three sub-sections: next 3 meetings (title, time, attendee count), top 5 emails sorted by importance first then recency (sender, subject, preview), due/overdue work items. Each sub-section renders independently with its own error/empty state per FR-004, FR-101, FR-102, FR-103. All items are clickable links opening in new tabs per FR-104
- [x] T013 [P] [US1] Create ADO Overview widget in `components/widgets/ado-overview.tsx` — accepts ADO data as props. Sections: active work items (top 10, title/state/type/iteration), review PRs (count badge + list), created PRs (count + list), pipeline runs (latest 5, name/status icon/duration). All items link to ADO web URLs per FR-201 through FR-205
- [x] T014 [P] [US1] Create GitHub Activity widget in `components/widgets/github-activity.tsx` — accepts GitHub data as props. Sections: open PRs (top 10, title/repo/status/review state), failing workflow runs (workflow name/PR/failure status), recent commits (last 5, message/repo/date). All items link to GitHub web URLs per FR-301 through FR-304
- [x] T015 [P] [US1] Create Comms Snapshot widget in `components/widgets/comms-snapshot.tsx` — accepts pre-filtered email and meeting data as props (emails already exclude Today's Focus IDs). Sections: unread count + top 5 unread emails (sender/subject/time), next meeting (title/time/join link), top 3 important emails. All items link to Outlook web per FR-401 through FR-404

### Integration

- [x] T016 [US1] Wire all four widgets into `app/page.tsx` bento grid — replace placeholders with actual widget components, pass data from JSON reads as props, wrap each widget in `<Suspense fallback={<WidgetSkeleton />}>` using components from T008b per FR-003. Verify all four sections render at 1280px+ per FR-013

**Checkpoint**: User Story 1 complete — dashboard displays all four sections with live data from JSON files

---

## Phase 4: User Story 2 — Auto & Manual Refresh (Priority: P2)

**Goal**: Dashboard re-reads JSON files every 5 minutes automatically. Manual refresh button triggers immediate re-read. Duplicate requests suppressed.

**Independent Test**: Load dashboard, wait 5 minutes (or adjust interval for testing), verify data re-reads. Click refresh button, verify widgets reload.

- [x] T017 [US2] Create client-side `DashboardShell` wrapper component in `components/dashboard-shell.tsx` — uses `useEffect` + `setInterval` with `router.refresh()` for 5-minute auto-polling per research.md R3. Includes `useRef` flag for duplicate suppression per FR-008. Exposes `onRefresh` callback for manual refresh button
- [x] T018 [US2] Add manual refresh button (Phosphor `ArrowsClockwise` icon) to `components/dashboard-header.tsx` — calls `onRefresh` prop, disabled while refresh in progress per FR-007
- [x] T019 [US2] Integrate `DashboardShell` into `app/page.tsx` — wrap bento grid content, connect refresh button callback, update header timestamp on refresh completion per FR-005, FR-006

**Checkpoint**: User Story 2 complete — auto-refresh and manual refresh working with dedup

---

## Phase 5: User Story 3 — User Configuration via Environment (Priority: P2)

**Goal**: Colleagues can clone the repo, configure `.env.local`, and run their own dashboard instance.

**Independent Test**: Copy `.env.example` to `.env.local`, fill in values, run `npm run dev`. Dashboard works.

- [x] T020 [P] [US3] Create `.env.example` at project root with placeholder values and inline comments for `ADO_ORGANIZATION`, `ADO_PROJECT`, `GITHUB_USERNAME` per FR-010
- [x] T021 [P] [US3] Create Copilot refresh agent prompt at `.github/prompts/refresh-dashboard.prompt.md` — instructs Copilot to read env vars from `.env.local`, then: (a) fetch meetings + emails from Work IQ MCP and write `data/workiq.json` per `contracts/workiq.json.md`, (b) fetch work items, PRs, pipelines from ADO MCP scoped to ADO_ORGANIZATION/ADO_PROJECT and write `data/ado.json` per `contracts/ado.json.md`, (c) fetch PRs, workflows, commits from GitHub MCP for GITHUB_USERNAME and write `data/github.json` per `contracts/github.json.md`. All files MUST include `fetchedAt` ISO timestamp and match contract schemas exactly
- [x] T022 [US3] Update `README.md` with setup instructions: prerequisites, clone, `npm install`, copy `.env.example` to `.env.local`, configure env vars, run refresh agent, `npm run dev`, open `localhost:3000` per FR-011

**Checkpoint**: User Story 3 complete — shareable setup with env-based configuration and refresh agent

---

## Phase 6: User Story 4 — Dark/Light Theme Toggle (Priority: P3)

**Goal**: Theme toggle button in header. Defaults to dark mode. Persists preference via next-themes localStorage.

**Independent Test**: Load dashboard (dark mode). Click toggle (light mode). Reload (light mode persists).

- [x] T023 [US4] Create theme toggle component in `components/theme-toggle.tsx` — uses `useTheme()` from next-themes, Phosphor Sun/Moon icons, switches between dark/light per FR-012
- [x] T024 [US4] Add theme toggle to `components/dashboard-header.tsx` — render toggle button in header bar next to refresh button per FR-005

**Checkpoint**: User Story 4 complete — dark/light toggle working with persistence

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final cleanup, error state polish, and validation

- [x] T025 [P] Add empty state messages to all widgets — "No meetings today", "No work items due", "No open PRs", "No unread emails" etc. per edge case spec
- [x] T026 Verify all external links open in new tabs (`target="_blank"` with `rel="noopener noreferrer"`) across all four widgets per SC-005
- [x] T027 Run `npm run typecheck` and fix any TypeScript strict mode errors across all new files
- [x] T028 Run quickstart.md validation — follow setup steps end-to-end, verify refresh agent overwrites fixture data from T003 with real data, and confirm SC-003 (clone-to-dashboard in under 5 minutes)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on T001 (shadcn components installed) — includes types, data layer, AND skeleton components — BLOCKS all widgets
- **User Story 1 (Phase 3)**: Depends on Phase 2 completion (types + data layer)
- **User Story 2 (Phase 4)**: Depends on T016 (widgets wired into page)
- **User Story 3 (Phase 5)**: Can start after Phase 2 — T020 and T021 are independent of UI work
- **User Story 4 (Phase 6)**: Depends on T010 (header component exists)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Needs Phase 2 — no dependencies on other stories
- **US2 (P2)**: Needs US1 complete (widgets must exist to refresh)
- **US3 (P2)**: Independent of UI — can run in parallel with US1/US2 (T020, T021 only need contracts/)
- **US4 (P3)**: Needs header component from US1 (T010)

### Within User Story 1

- T009 (theme default), T010 (header), T011 (page layout) → sequential
- T012, T013, T014, T015 (widgets) → all parallel (different files)
- T016 (integration) → depends on T011 + all widgets

### Parallel Opportunities

- **Phase 1**: T002 and T003 can run in parallel with T001
- **Phase 2**: T004, T005, T006, T007, T008b all parallel (different files). T008 depends on T004-T007
- **Phase 3**: T012, T013, T014, T015 all parallel (different widget files)
- **Phase 5**: T020 and T021 can start as soon as Phase 2 is done, parallel with US1 widget work
- **Phase 7**: T025 can run in parallel with T026

---

## Parallel Example: User Story 1

```
T009 (theme default) ─┐
T010 (header)         ─┤
T011 (page layout)    ─┘─→ sequential (page depends on header)
                            │
                            ├─→ T012 (Today's Focus)   ─┐
                            ├─→ T013 (ADO Overview)     ─┤── parallel
                            ├─→ T014 (GitHub Activity)  ─┤
                            └─→ T015 (Comms Snapshot)   ─┘
                                                         │
                                                         └─→ T016 (integration)
```

## Implementation Strategy

### MVP First

User Story 1 alone delivers a complete, usable dashboard. After
Phase 3 (T016 checkpoint), the dashboard is functional:
- All 4 sections visible with data
- All items clickable
- Dark mode default

### Incremental Delivery

| Increment | Stories | What You Get |
|-----------|---------|--------------|
| MVP | US1 | Static dashboard with all 4 sections, manual page reload to refresh |
| +Refresh | US1 + US2 | Auto-refresh + manual refresh button |
| +Config | US1 + US2 + US3 | Shareable with colleagues, refresh agent ready |
| +Polish | All | Theme toggle, loading skeletons, empty states |
