import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  CalendarBlank,
  Envelope,
  GitPullRequest,
  Kanban,
  Lightning,
  CheckCircle,
  EnvelopeOpen,
  Star,
  GitCommit,
  Clock,
} from "@phosphor-icons/react/dist/ssr"

export function EmptyMeetings() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarBlank size={24} />
        </EmptyMedia>
        <EmptyTitle>No meetings today</EmptyTitle>
        <EmptyDescription>
          Your calendar is clear — use this time for deep focused work.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyEmails() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <EnvelopeOpen size={24} />
        </EmptyMedia>
        <EmptyTitle>Inbox zero</EmptyTitle>
        <EmptyDescription>
          No recent emails to surface. You&apos;re all caught up.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyUnreadEmails() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CheckCircle size={24} />
        </EmptyMedia>
        <EmptyTitle>All read</EmptyTitle>
        <EmptyDescription>
          No unread emails — you&apos;re on top of your inbox.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyImportantEmails() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Star size={24} />
        </EmptyMedia>
        <EmptyTitle>No flagged emails</EmptyTitle>
        <EmptyDescription>
          Nothing marked as important right now.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyWorkItems() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Kanban size={24} />
        </EmptyMedia>
        <EmptyTitle>No work items due</EmptyTitle>
        <EmptyDescription>
          Nothing overdue or due today. Check the ADO Overview for your full backlog.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyWorkItemsTable() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Kanban size={24} />
        </EmptyMedia>
        <EmptyTitle>No work items</EmptyTitle>
        <EmptyDescription>
          Run the refresh agent to load your ADO work items.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyPullRequests() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <GitPullRequest size={24} />
        </EmptyMedia>
        <EmptyTitle>No open pull requests</EmptyTitle>
        <EmptyDescription>
          No PRs to review or waiting on feedback.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyPipelines() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Lightning size={24} />
        </EmptyMedia>
        <EmptyTitle>No recent pipelines</EmptyTitle>
        <EmptyDescription>
          No pipeline or workflow runs found in the current snapshot.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyCommits() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <GitCommit size={24} />
        </EmptyMedia>
        <EmptyTitle>No recent commits</EmptyTitle>
        <EmptyDescription>
          No commits found in the current snapshot.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyUpcomingMeetings() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Clock size={24} />
        </EmptyMedia>
        <EmptyTitle>No upcoming meetings</EmptyTitle>
        <EmptyDescription>
          Nothing scheduled next — enjoy the focus time.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyActivity() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Lightning size={24} />
        </EmptyMedia>
        <EmptyTitle>No recent activity</EmptyTitle>
        <EmptyDescription>
          Run the refresh agent to load your latest activity.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
