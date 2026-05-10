<!--
  Sync Impact Report
  ==================
  Version change: 0.0.0 (template) → 1.0.0
  Modified principles: N/A (initial ratification)
  Added sections:
    - Core Principles (6 principles)
    - Dashboard Sections (future spec guidance)
    - Governance
  Removed sections: N/A
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ no update needed (generic)
    - .specify/templates/spec-template.md ✅ no update needed (generic)
    - .specify/templates/tasks-template.md ✅ no update needed (generic)
  Follow-up TODOs: None
-->

# MyMSDashboard Constitution

A personal productivity dashboard that aggregates work context from
multiple data sources — M365 (via Work IQ), Azure DevOps, and
GitHub — into a single local-only web interface. It gives the user
a unified morning view of what needs attention today.

## Core Principles

### I. Data Aggregation First

The dashboard's entire value is surfacing the right data at the
right time. Every widget MUST connect to a real data source:

- **Work IQ** for M365 data (email, calendar, Teams)
- **ADO MCP** for Azure DevOps (work items, PRs, pipelines)
- **GitHub MCP** for GitHub (PRs, workflows, commits)

No mock or placeholder widgets are permitted in the final product.
All data-fetching logic MUST be traceable to a named source.

### II. Widget Architecture

Each dashboard card is an independent React component that owns
its own data fetching, loading state, and error handling.

- Widgets MUST degrade gracefully when an API is unavailable,
  showing a clear error state instead of crashing the page.
- Widgets MUST NOT share mutable state with other widgets.
- Each widget MUST render meaningful content independently of
  whether sibling widgets have loaded.

### III. shadcn/ui Design System (NON-NEGOTIABLE)

All UI MUST use shadcn/ui components with Tailwind CSS.

- Components live in `components/ui/` and are customized there.
- No mixing with other component libraries. Material UI,
  Fluent UI, Chakra, and all other third-party component
  libraries are explicitly forbidden.
- Styling MUST use Tailwind utility classes or shadcn/ui
  theming primitives — no raw CSS modules or styled-components.

### IV. Type Safety (NON-NEGOTIABLE)

TypeScript strict mode is mandatory across the entire codebase.

- All API responses MUST have typed interfaces.
- The `any` type is forbidden. Use `unknown` with type guards
  when the shape is genuinely uncertain.
- Data models for each MCP source MUST be defined in a shared
  `types/` directory at the project root.

### V. Privacy-Conscious

No data is persisted to disk or a database.

- All data is fetched on-demand when the dashboard loads.
- No caching of sensitive email, calendar, or work item content.
- This is a live view, not a data store. Each page load starts
  with a clean slate.
- No telemetry, analytics, or external data transmission.

### VI. Simplicity & YAGNI

Start with the minimum useful dashboard.

- No authentication system, no user management, no multi-tenant
  support. This is a single-user local tool.
- Avoid premature abstraction. Extract shared code only when
  the same logic appears in three or more places.
- Every new dependency MUST justify its inclusion. Prefer
  built-in platform capabilities over additional packages.

## Dashboard Sections

These sections guide future feature specifications:

- **Today's Focus**: Upcoming meetings, urgent/recent emails,
  work items due today.
- **ADO Overview**: Assigned work items, PRs awaiting review,
  recent build/pipeline status.
- **GitHub Activity**: Open PRs, failing workflow runs, recent
  commits.
- **Comms Snapshot**: Important/unread emails, next meeting
  details.

## Governance

This constitution supersedes all ad-hoc decisions. All specs and
plans MUST verify compliance with these principles before
implementation begins.

- **Amendments**: Require a version bump and documented
  rationale. Changes to NON-NEGOTIABLE principles require MAJOR
  version increments.
- **Versioning**: MAJOR for principle removals or redefinitions,
  MINOR for new principles or material expansions, PATCH for
  clarifications and wording fixes.
- **Compliance**: Every spec MUST include a constitution check
  gate. Violations MUST be explicitly justified in the plan's
  Complexity Tracking table.

**Version**: 1.0.0 | **Ratified**: 2026-05-09 | **Last Amended**: 2026-05-09
