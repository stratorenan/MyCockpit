# Research: Bento Dashboard

**Feature**: `001-bento-dashboard`
**Date**: 2026-05-09

## R1: JSON File-Based Data Layer in Next.js App Router

**Context**: The dashboard reads pre-fetched JSON files from
`data/` instead of calling APIs directly. Need to determine the
best pattern for reading local JSON files in Next.js RSC.

**Decision**: Use `fs.readFile` in server-side utility functions
called from React Server Components. Each JSON file includes a
`fetchedAt` timestamp.

**Rationale**:
- Next.js App Router components are server components by default —
  `fs` module is available without API routes.
- `fs.readFile` with `JSON.parse` is the simplest pattern. No
  need for Route Handlers or Server Actions for read-only data.
- Each widget calls a typed read function (e.g., `readWorkIQData()`)
  that returns a parsed, validated object or a structured error.
- File-not-found is handled gracefully — returns an error object
  that the widget renders as "Run the refresh agent to load data."
- `{ cache: 'no-store' }` behavior is default in App Router for
  dynamic rendering — JSON files are re-read on each request.

**Alternatives considered**:
- Route Handlers (`/api/data/workiq`): Adds unnecessary HTTP hop.
  Direct `fs.readFile` in RSC is simpler and faster.
- `import` with JSON modules: Bundled at build time, won't reflect
  refreshed files without rebuild. Rejected.
- `fetch('file://...')`: Not supported by Next.js fetch. Rejected.

## R2: Bento Grid Layout with Tailwind CSS 4

**Context**: Need a 2×2 bento grid layout where all four sections
are visible simultaneously at 1280px+ viewport width.

**Decision**: Use CSS Grid via Tailwind utility classes with a 2×2
layout. Today's Focus (top-left) spans extra height as the "large
card."

**Rationale**:
- Tailwind CSS 4 supports `grid`, `grid-cols-2`, `gap-*` utilities.
- The bento layout is a simple 2-column grid:
  ```
  grid grid-cols-2 gap-4
  ```
- Today's Focus gets `row-span-1` like the others — equal height
  keeps the grid clean and avoids complex spanning logic.
- At 1280px+, all 4 cards are visible. Below that, stack to single
  column via `grid-cols-1 lg:grid-cols-2` with `lg` breakpoint
  (1024px) being close enough, or use a custom breakpoint.
- `min-h-screen` on the grid container ensures full viewport use.

**Alternatives considered**:
- Flexbox with percentage widths: More complex for equal-height
  cards. CSS Grid is purpose-built for this.
- Third-party grid library (react-grid-layout): Overkill for a
  fixed 2×2 layout. Violates Constitution VI (YAGNI).

## R3: Auto-Refresh Polling with React 19 and Next.js RSC

**Context**: The dashboard must re-read JSON files every 5 minutes
to pick up data refreshed by the Copilot agent. Need a client-side
polling mechanism that triggers server-side re-reads.

**Decision**: Use a client component wrapper with `useEffect` +
`setInterval` that calls `router.refresh()` every 5 minutes. This
triggers Next.js to re-render server components, which re-read
the JSON files.

**Rationale**:
- `router.refresh()` (from `next/navigation`) re-fetches the
  server component tree without a full page reload, preserving
  client state (theme, scroll position).
- The polling interval lives in a single client component
  (`DashboardShell`) that wraps the server-rendered widgets.
- Manual refresh button calls the same `router.refresh()` and
  resets the interval timer.
- Duplicate suppression: A `useRef` flag tracks whether a refresh
  is in progress. If `refreshing.current === true`, subsequent
  refresh requests are ignored.
- The `fetchedAt` timestamp from the JSON files is displayed in
  the header — this reflects when the *data* was last fetched by
  the agent, not when the UI last polled.

**Alternatives considered**:
- Server-Sent Events / WebSockets: Overkill for a local tool that
  re-reads files. Violates Constitution VI.
- `revalidatePath`/`revalidateTag`: Designed for ISR caching, not
  applicable to uncached `fs.readFile` calls.
- SWR / React Query: Would require Route Handlers (API routes).
  `router.refresh()` is simpler and stays in the RSC model.

## R4: Email Deduplication Between Today's Focus and Comms Snapshot

**Context**: Per spec clarification, emails shown in Today's Focus
(FR-102: top 5 recent/important) must be excluded from Comms
Snapshot (FR-401: top 5 unread; FR-403: top 3 important).

**Decision**: The page-level server component reads `workiq.json`
once and passes pre-filtered email lists to each widget as props.

**Rationale**:
- Both widgets consume the same `workiq.json` file. Reading it
  once at the page level avoids duplicate file reads.
- The page component selects Today's Focus emails first (top 5
  recent/important), collects their IDs, then filters those IDs
  out before passing emails to Comms Snapshot.
- This keeps widgets stateless — they receive pre-filtered data
  as props and render it. No cross-widget coordination needed.
- Dedup logic is a simple `filter()` call on the email array,
  keyed by a unique email ID from the JSON data.

**Alternatives considered**:
- Each widget reads `workiq.json` independently and deduplicates
  via shared context: Requires shared mutable state, violates
  Constitution Principle II.
- Server Action that returns pre-filtered data per widget: Over-
  engineered. A single `readFile` + filter is simpler.

## R5: Theme Toggle — Default Dark Mode

**Context**: The existing `theme-provider.tsx` uses `defaultTheme:
"system"`. The spec requires `defaultTheme: "dark"`.

**Decision**: Change the ThemeProvider `defaultTheme` prop from
`"system"` to `"dark"`. Add a theme toggle button component in the
header using `useTheme()` from next-themes.

**Rationale**:
- next-themes is already installed and configured. Only the
  default value needs to change.
- The toggle button uses Phosphor icons (Sun/Moon) and calls
  `setTheme()` to switch between dark and light.
- Theme persistence is handled automatically by next-themes via
  localStorage — no additional code needed.

**Alternatives considered**:
- Keep `system` default and override: Would not satisfy the spec
  requirement of defaulting to dark on first visit.

## R6: Widget Error & Empty States

**Context**: Widgets must handle three states: loading (skeleton),
error (file missing or invalid), and empty (data present but no
items match).

**Decision**: Each widget renders conditionally based on data state.
The data reading utility returns a discriminated union:
`{ status: 'ok', data: T, fetchedAt: string }` or
`{ status: 'error', message: string }`.

**Rationale**:
- Discriminated unions are idiomatic TypeScript and provide
  exhaustive type checking.
- Skeleton loading is handled by React Suspense boundaries — each
  widget is wrapped in `<Suspense fallback={<WidgetSkeleton />}>`.
- Error states: When `status === 'error'`, the widget renders a
  Card with an error message and suggestion to run the refresh
  agent.
- Empty states: When `status === 'ok'` but the relevant array is
  empty, the widget renders a friendly message (e.g., "No meetings
  today").
- For Today's Focus (multi-source), each sub-section (meetings,
  emails, work items) has its own error/empty state.

**Alternatives considered**:
- Error boundaries with `throw`: Would require client components
  for error boundary `class` components. Conditional rendering in
  RSC is simpler.
- Single global error handler: Violates Constitution Principle II
  (independent widget error handling).
