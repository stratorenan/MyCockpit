"use client"

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  GitPullRequest,
  GitCommit,
  Lightning,
  ArrowSquareOut,
  CheckCircle,
  Warning,
  Clock,
  CircleDashed,
} from "@phosphor-icons/react"
import type { DataResult } from "@/types/dashboard"
import type { GitHubData } from "@/types/github"
import { formatRelativeTime, formatDateTime } from "@/components/widgets/dashboard-utils"
import {
  EmptyPullRequests,
  EmptyCommits,
} from "@/components/widgets/empty-states"

interface GitHubContentProps {
  github: DataResult<GitHubData>
  fetchedAt: string | null
  localCommits?: LocalCommit[]
}

export interface LocalCommit {
  sha: string
  message: string
  authoredAt: string
  branch: string | null
  repository: string
}

const reviewStateConfig: Record<
  string,
  { label: string; color: string; icon: typeof CheckCircle }
> = {
  approved: { label: "Approved", color: "var(--chart-2)", icon: CheckCircle },
  changes_requested: { label: "Changes requested", color: "var(--chart-5)", icon: Warning },
  pending: { label: "Pending review", color: "var(--chart-3)", icon: Clock },
  none: { label: "No review", color: "var(--muted-foreground)", icon: CircleDashed },
}

const statusConfig: Record<string, { label: string; color: string }> = {
  open: { label: "Open", color: "var(--chart-2)" },
  closed: { label: "Closed", color: "var(--chart-5)" },
  merged: { label: "Merged", color: "var(--chart-1)" },
}

const conclusionConfig: Record<string, { label: string; color: string }> = {
  success: { label: "Success", color: "var(--chart-2)" },
  failure: { label: "Failed", color: "var(--chart-5)" },
  cancelled: { label: "Cancelled", color: "var(--muted-foreground)" },
  skipped: { label: "Skipped", color: "var(--muted-foreground)" },
}

export function GitHubContent({ github, fetchedAt, localCommits = [] }: GitHubContentProps) {
  if (github.status === "error") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <PageHeader fetchedAt={fetchedAt} />
        <Card className="border-border/70 bg-card/80">
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">{github.message}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { pullRequests, workflowRuns, commits } = github.data
  const openPrs = pullRequests.filter((pr) => pr.status === "open")
  const failingRuns = workflowRuns.filter((r) => r.conclusion === "failure")

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <PageHeader fetchedAt={fetchedAt} />

      <div className="space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Open PRs" value={openPrs.length} color="var(--chart-2)" />
          <StatCard label="Total PRs" value={pullRequests.length} />
          <StatCard label="Commits" value={commits.length || localCommits.length} color="var(--chart-1)" />
          <StatCard
            label="Failing workflows"
            value={failingRuns.length}
            color={failingRuns.length > 0 ? "var(--chart-5)" : undefined}
          />
        </div>

        {/* Pull Requests */}
        <Card className="border-border/70 bg-card/80">
          <CardHeader>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              Pull requests
            </CardDescription>
            <CardTitle className="mt-1">Open pull requests</CardTitle>
            <p className="text-xs text-muted-foreground">
              {openPrs.length} open across your repositories
            </p>
          </CardHeader>
          <CardContent>
            {pullRequests.length === 0 ? (
              <div className="flex h-[200px] items-center justify-center">
                <EmptyPullRequests />
              </div>
            ) : (
              <div className="space-y-3">
                {pullRequests.map((pr) => {
                  const review = reviewStateConfig[pr.reviewState] ?? reviewStateConfig.none
                  const status = statusConfig[pr.status] ?? statusConfig.open
                  const ReviewIcon = review.icon

                  return (
                    <a
                      key={pr.number}
                      href={pr.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-4 rounded-lg border border-border/70 bg-card/80 p-4 transition-colors hover:border-border hover:bg-muted/30"
                    >
                      <div
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-none border"
                        style={{ borderColor: status.color, color: status.color }}
                      >
                        <GitPullRequest size={16} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{pr.title}</span>
                          <span className="font-mono text-xs text-muted-foreground">
                            #{pr.number}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {pr.repository}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px]"
                            style={{ borderColor: status.color, color: status.color }}
                          >
                            {status.label}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] inline-flex items-center gap-1"
                            style={{ borderColor: review.color, color: review.color }}
                          >
                            <ReviewIcon size={12} />
                            {review.label}
                          </Badge>
                        </div>
                      </div>

                      <ArrowSquareOut
                        size={16}
                        className="shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    </a>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {/* Recent Commits */}
          <Card className="border-border/70 bg-card/80">
            <CardHeader>
              <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
                Source control
              </CardDescription>
              <CardTitle className="mt-1">Recent commits</CardTitle>
            </CardHeader>
            <CardContent>
              {commits.length > 0 ? (
                <div className="space-y-2">
                  {commits.map((commit) => (
                    <a
                      key={commit.sha}
                      href={commit.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-3 rounded-lg border border-border/70 p-3 transition-colors hover:border-border hover:bg-muted/30"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-none border border-border/70 text-muted-foreground">
                        <GitCommit size={14} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium leading-snug">
                          {commit.message}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span>{commit.repository}</span>
                          <span>·</span>
                          <code className="font-mono">{commit.sha.slice(0, 7)}</code>
                          <span>·</span>
                          <span>
                            {formatRelativeTime(commit.authoredAt)} ·{" "}
                            {formatDateTime(commit.authoredAt)}
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : localCommits.length > 0 ? (
                <div className="space-y-2">
                  {localCommits.map((commit) => (
                    <div
                      key={commit.sha}
                      className="flex items-start gap-3 rounded-lg border border-border/70 p-3"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-none border border-border/70 text-muted-foreground">
                        <GitCommit size={14} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium leading-snug">
                          {commit.message}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="font-medium text-foreground/70">{commit.repository}</span>
                          {commit.branch && (
                            <>
                              <span>·</span>
                              <Badge variant="secondary" className="font-mono text-[10px]">
                                {commit.branch}
                              </Badge>
                            </>
                          )}
                          <span>·</span>
                          <code className="font-mono">{commit.sha.slice(0, 7)}</code>
                          <span>·</span>
                          <span>
                            {formatRelativeTime(commit.authoredAt)} ·{" "}
                            {formatDateTime(commit.authoredAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-[200px] items-center justify-center">
                  <EmptyCommits />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Workflow Runs */}
          <Card className="border-border/70 bg-card/80">
            <CardHeader>
              <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
                CI/CD
              </CardDescription>
              <CardTitle className="mt-1">Workflow runs</CardTitle>
              {failingRuns.length > 0 && (
                <Badge variant="destructive" className="w-fit font-mono text-[10px]">
                  {failingRuns.length} failing
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              {workflowRuns.length === 0 ? (
                <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
                  <div className="text-center">
                    <Lightning size={24} className="mx-auto mb-2 text-muted-foreground" />
                    <p>No recent workflow runs</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {workflowRuns.map((run) => {
                    const conclusion =
                      conclusionConfig[run.conclusion] ?? conclusionConfig.skipped

                    return (
                      <a
                        key={run.id}
                        href={run.webUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-3 rounded-lg border border-border/70 p-3 transition-colors hover:border-border hover:bg-muted/30"
                      >
                        <div
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: conclusion.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{run.workflowName}</p>
                          {run.prTitle && (
                            <p className="text-[11px] text-muted-foreground truncate">
                              {run.prTitle}
                            </p>
                          )}
                        </div>
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px]"
                          style={{
                            borderColor: conclusion.color,
                            color: conclusion.color,
                          }}
                        >
                          {conclusion.label}
                        </Badge>
                      </a>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function PageHeader({ fetchedAt }: { fetchedAt: string | null }) {
  const formattedTime = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Europe/Dublin",
      })
    : null

  return (
    <header className="mb-6">
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">GitHub</h1>
          {formattedTime && (
            <p className="text-sm text-muted-foreground">
              Last updated: {formattedTime}
            </p>
          )}
        </div>
      </div>
      <Separator className="mt-4" />
    </header>
  )
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color?: string
}) {
  return (
    <Card className="border-border/70 bg-card/80">
      <CardContent className="pt-4 pb-4">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <p
          className="mt-1 font-mono text-2xl font-bold"
          style={color ? { color } : undefined}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  )
}
