import type { AdoData, AdoPullRequest, PipelineRun, WorkItem } from "@/types/ado"
import type { GitHubData, GitHubPullRequest, WorkflowRun } from "@/types/github"
import type { Email, Meeting } from "@/types/workiq"

export const WORK_ITEM_BUCKET_ORDER = [
  "new",
  "todo",
  "active",
  "review",
  "resolved",
  "closed",
] as const

export type WorkItemBucket = (typeof WORK_ITEM_BUCKET_ORDER)[number]

export const WORK_ITEM_BUCKET_LABELS: Record<WorkItemBucket, string> = {
  new: "New",
  todo: "To Do",
  active: "Active",
  review: "In Review",
  resolved: "Resolved",
  closed: "Closed",
}

export const WORK_ITEM_BUCKET_COLORS: Record<WorkItemBucket, string> = {
  new: "var(--chart-1)",
  todo: "var(--chart-4)",
  active: "var(--chart-3)",
  review: "var(--chart-2)",
  resolved: "var(--chart-5)",
  closed: "var(--muted-foreground)",
}

export const PIPELINE_STATUS_ORDER = [
  "succeeded",
  "failed",
  "running",
  "canceled",
] as const

export type PipelineStatusBucket = (typeof PIPELINE_STATUS_ORDER)[number]

export const PIPELINE_STATUS_LABELS: Record<PipelineStatusBucket, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
  canceled: "Canceled",
}

export const PIPELINE_STATUS_COLORS: Record<PipelineStatusBucket, string> = {
  succeeded: "var(--chart-2)",
  failed: "var(--chart-5)",
  running: "var(--chart-3)",
  canceled: "var(--chart-4)",
}

export const REVIEW_STATE_ORDER = [
  "approved",
  "changes_requested",
  "pending",
] as const

export type ReviewStateBucket = (typeof REVIEW_STATE_ORDER)[number]

export const REVIEW_STATE_LABELS: Record<ReviewStateBucket, string> = {
  approved: "Approved",
  changes_requested: "Changes requested",
  pending: "Pending",
}

export const REVIEW_STATE_COLORS: Record<ReviewStateBucket, string> = {
  approved: "var(--chart-2)",
  changes_requested: "var(--chart-5)",
  pending: "var(--chart-3)",
}

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Dublin",
})

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Dublin",
})

export function chartColor(index: number) {
  return `var(--chart-${(index % 5) + 1})`
}

export function normalizeWorkItemState(state: string): WorkItemBucket {
  const value = state.toLowerCase()

  if (/closed|removed|abandoned|canceled|cancelled|cut/.test(value)) {
    return "closed"
  }

  if (/resolved|done|complete|completed|fixed|ready/.test(value)) {
    return "resolved"
  }

  if (/review/.test(value)) {
    return "review"
  }

  if (/active|progress|doing|in progress/.test(value)) {
    return "active"
  }

  if (/to do|todo|planned/.test(value)) {
    return "todo"
  }

  return "new"
}

export function getWorkItemDistribution(workItems: WorkItem[]) {
  const counts = {
    new: 0,
    todo: 0,
    active: 0,
    review: 0,
    resolved: 0,
    closed: 0,
  } satisfies Record<WorkItemBucket, number>

  for (const item of workItems) {
    counts[normalizeWorkItemState(item.state)] += 1
  }

  return WORK_ITEM_BUCKET_ORDER.map((bucket) => ({
    bucket,
    label: WORK_ITEM_BUCKET_LABELS[bucket],
    count: counts[bucket],
    fill: WORK_ITEM_BUCKET_COLORS[bucket],
  }))
}

export function getCombinedOpenPrCount(ado?: AdoData, github?: GitHubData) {
  const adoOpen = new Set<number>()

  for (const pr of ado?.reviewPullRequests ?? []) {
    if (pr.status === "active") adoOpen.add(pr.id)
  }

  for (const pr of ado?.createdPullRequests ?? []) {
    if (pr.status === "active") adoOpen.add(pr.id)
  }

  const githubOpen =
    github?.pullRequests.filter((pullRequest) => pullRequest.status === "open")
      .length ?? 0

  return {
    total: adoOpen.size + githubOpen,
    ado: adoOpen.size,
    github: githubOpen,
  }
}

function normalizeWorkflowStatus(
  conclusion: WorkflowRun["conclusion"]
): PipelineStatusBucket {
  if (conclusion === "success") return "succeeded"
  if (conclusion === "failure") return "failed"
  return "canceled"
}

export function getCombinedPipelineDistribution(
  pipelineRuns: PipelineRun[] = [],
  workflowRuns: WorkflowRun[] = []
) {
  const counts = {
    succeeded: 0,
    failed: 0,
    running: 0,
    canceled: 0,
  } satisfies Record<PipelineStatusBucket, number>

  for (const run of pipelineRuns) {
    counts[run.status] += 1
  }

  for (const run of workflowRuns) {
    counts[normalizeWorkflowStatus(run.conclusion)] += 1
  }

  const items = PIPELINE_STATUS_ORDER.map((status) => ({
    status,
    label: PIPELINE_STATUS_LABELS[status],
    count: counts[status],
    fill: PIPELINE_STATUS_COLORS[status],
  }))

  return {
    items,
    total: pipelineRuns.length + workflowRuns.length,
    succeeded: counts.succeeded,
    failed: counts.failed,
    running: counts.running,
    canceled: counts.canceled,
    sources: {
      ado: pipelineRuns.length,
      github: workflowRuns.length,
    },
  }
}

export function getPipelineHealthTone(rate: number, total: number) {
  if (total === 0) {
    return {
      label: "No recent runs",
      color: "var(--muted-foreground)",
    }
  }

  if (rate >= 0.8) {
    return {
      label: "Healthy",
      color: "var(--chart-2)",
    }
  }

  if (rate >= 0.5) {
    return {
      label: "Watch",
      color: "var(--chart-3)",
    }
  }

  return {
    label: "At risk",
    color: "var(--chart-5)",
  }
}

export function getReviewDistribution(
  githubPullRequests: GitHubPullRequest[] = [],
  adoReviewPullRequests: AdoPullRequest[] = []
) {
  const counts = {
    approved: 0,
    changes_requested: 0,
    pending: 0,
  } satisfies Record<ReviewStateBucket, number>

  for (const pullRequest of githubPullRequests) {
    if (pullRequest.reviewState === "approved") {
      counts.approved += 1
      continue
    }

    if (pullRequest.reviewState === "changes_requested") {
      counts.changes_requested += 1
      continue
    }

    counts.pending += 1
  }

  counts.pending += adoReviewPullRequests.filter(
    (pullRequest) => pullRequest.status === "active"
  ).length

  return REVIEW_STATE_ORDER.map((state) => ({
    state,
    label: REVIEW_STATE_LABELS[state],
    count: counts[state],
    fill: REVIEW_STATE_COLORS[state],
  }))
}

export function getEmailStats(emails: Email[]) {
  const unread = emails.filter((email) => !email.isRead).length
  const important = emails.filter((email) => email.isImportant).length
  const unreadImportant = emails.filter(
    (email) => !email.isRead && email.isImportant
  ).length

  return {
    total: emails.length,
    unread,
    read: emails.length - unread,
    important,
    unreadImportant,
  }
}

export function getTodayMeetings(meetings: Meeting[]) {
  const today = new Date()

  return meetings
    .filter((meeting) => {
      const date = new Date(meeting.startTime)

      return (
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate()
      )
    })
    .sort(
      (left, right) =>
        new Date(left.startTime).getTime() - new Date(right.startTime).getTime()
    )
}

export function getUpcomingMeetings(meetings: Meeting[]) {
  const now = Date.now()

  return [...meetings]
    .filter((meeting) => new Date(meeting.startTime).getTime() >= now)
    .sort(
      (left, right) =>
        new Date(left.startTime).getTime() - new Date(right.startTime).getTime()
    )
}

export function getNextMeeting(meetings: Meeting[]) {
  return getUpcomingMeetings(meetings)[0] ?? null
}

export function formatTime(value: string | null | undefined) {
  if (!value) return "—"

  return timeFormatter.format(new Date(value))
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—"

  return dateTimeFormatter.format(new Date(value))
}

export function formatRelativeTime(value: string | null | undefined) {
  if (!value) return "Unknown time"

  const timestamp = new Date(value).getTime()

  if (Number.isNaN(timestamp)) return "Unknown time"

  const difference = timestamp - Date.now()
  const absolute = Math.abs(difference)

  if (absolute < 60 * 1000) {
    return difference >= 0 ? "Now" : "Just now"
  }

  if (absolute < 60 * 60 * 1000) {
    const minutes = Math.round(absolute / (60 * 1000))
    return difference >= 0 ? `in ${minutes}m` : `${minutes}m ago`
  }

  if (absolute < 24 * 60 * 60 * 1000) {
    const hours = Math.round(absolute / (60 * 60 * 1000))
    return difference >= 0 ? `in ${hours}h` : `${hours}h ago`
  }

  const days = Math.round(absolute / (24 * 60 * 60 * 1000))
  return difference >= 0 ? `in ${days}d` : `${days}d ago`
}

export function clampText(value: string, maxLength = 72) {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength - 1)}…`
}
