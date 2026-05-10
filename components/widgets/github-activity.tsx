"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Pie, PieChart, Cell } from "recharts"
import type { DataResult } from "@/types/dashboard"
import type { GitHubData } from "@/types/github"

interface GitHubActivityProps {
  result: DataResult<GitHubData>
}

const prChartConfig: ChartConfig = {
  count: { label: "PRs", color: "var(--chart-1)" },
}

const reviewStateColor: Record<string, string> = {
  approved: "var(--chart-2)",
  changes_requested: "var(--chart-5)",
  pending: "var(--chart-3)",
  none: "var(--chart-4)",
}

const reviewStateLabel: Record<string, string> = {
  approved: "Approved",
  changes_requested: "Changes",
  pending: "Pending",
  none: "No review",
}

export function GitHubActivity({ result }: GitHubActivityProps) {
  if (result.status === "error") {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            GitHub
          </p>
          <p className="mt-2 text-sm text-destructive">{result.message}</p>
        </CardContent>
      </Card>
    )
  }

  const { pullRequests, workflowRuns, commits } = result.data
  const failingRuns = workflowRuns.filter((r) => r.conclusion === "failure")

  const stateMap = new Map<string, number>()
  for (const pr of pullRequests) {
    stateMap.set(pr.reviewState, (stateMap.get(pr.reviewState) ?? 0) + 1)
  }
  const prStateData = Array.from(stateMap.entries()).map(([state, count]) => ({
    state: reviewStateLabel[state] ?? state,
    count,
    fill: reviewStateColor[state] ?? "var(--chart-4)",
  }))

  return (
    <>
      {/* GitHub Overview Card */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            GitHub Activity
          </p>
          <div className="mt-3 flex items-center gap-6">
            {/* Donut */}
            {prStateData.length > 0 && (
              <div className="relative shrink-0">
                <ChartContainer config={prChartConfig} className="h-[100px] w-[100px]">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="state" />} />
                    <Pie
                      data={prStateData}
                      dataKey="count"
                      nameKey="state"
                      cx="50%"
                      cy="50%"
                      innerRadius={28}
                      outerRadius={44}
                      paddingAngle={4}
                    >
                      {prStateData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-bold">{pullRequests.length}</span>
                  <span className="text-[9px] uppercase tracking-widest text-muted-foreground">PRs</span>
                </div>
              </div>
            )}
            {/* Metrics */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Open PRs</p>
                <p className="font-mono text-lg font-bold">{pullRequests.length}</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Commits</p>
                <p className="font-mono text-lg font-bold">{commits.length}</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Failing</p>
                <p className="font-mono text-lg font-bold" style={{ color: failingRuns.length > 0 ? "var(--chart-5)" : undefined }}>
                  {failingRuns.length}
                </p>
              </div>
            </div>
          </div>
          <Separator className="my-4" />
          {/* PR List */}
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            Open Pull Requests
          </p>
          {pullRequests.length > 0 ? (
            <ul className="space-y-1">
              {pullRequests.slice(0, 6).map((pr) => (
                <li key={pr.number}>
                  <a
                    href={pr.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md p-1.5 hover:bg-muted transition-colors"
                  >
                    <div
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: reviewStateColor[pr.reviewState] }}
                    />
                    <span className="truncate text-sm">{pr.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">
                      #{pr.number}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No open PRs</p>
          )}
        </CardContent>
      </Card>

      {/* Recent Commits Card */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Recent Commits
          </p>
          {commits.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {commits.slice(0, 5).map((c) => (
                <li key={c.sha}>
                  <a
                    href={c.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-md p-1.5 hover:bg-muted transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm">{c.message}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{c.repository}</p>
                    </div>
                    <code className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {c.sha}
                    </code>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No recent commits</p>
          )}
          {failingRuns.length > 0 && (
            <>
              <Separator className="my-4" />
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Failing Workflows
                </p>
                <Badge variant="destructive" className="font-mono text-[10px]">{failingRuns.length}</Badge>
              </div>
              <ul className="mt-2 space-y-1">
                {failingRuns.map((run) => (
                  <li key={run.id}>
                    <a
                      href={run.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-md p-1.5 hover:bg-muted transition-colors"
                    >
                      <div className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: "var(--chart-5)" }} />
                      <span className="text-sm">{run.workflowName}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}
