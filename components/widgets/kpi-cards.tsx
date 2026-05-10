"use client"

import type { ComponentType } from "react"

import {
  Briefcase,
  CalendarDots,
  ChartLine,
  EnvelopeSimple,
  GitPullRequest,
} from "@phosphor-icons/react"
import { Bar, BarChart } from "recharts"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { AdoData } from "@/types/ado"
import type { DataResult } from "@/types/dashboard"
import type { GitHubData } from "@/types/github"
import type { WorkIQData } from "@/types/workiq"

import {
  formatTime,
  getCombinedOpenPrCount,
  getCombinedPipelineDistribution,
  getEmailStats,
  getNextMeeting,
  getPipelineHealthTone,
  getReviewDistribution,
  getTodayMeetings,
  getWorkItemDistribution,
} from "./dashboard-utils"

interface KpiCardsProps {
  workiq: DataResult<WorkIQData>
  ado: DataResult<AdoData>
  github: DataResult<GitHubData>
}

const sparkConfig: ChartConfig = {
  value: { label: "Value", color: "var(--chart-1)" },
}

interface MetricCardProps {
  title: string
  value: string
  description: string
  badge?: string
  badgeVariant?: "default" | "secondary" | "destructive" | "outline"
  icon: ComponentType<{ size?: number; className?: string }>
  color: string
  trendData: Array<{ label: string; value: number }>
  trendLabel: string
  error?: string | null
}

function MetricCard({
  title,
  value,
  description,
  badge,
  badgeVariant = "outline",
  icon: Icon,
  color,
  trendData,
  trendLabel,
  error,
}: MetricCardProps) {
  return (
    <Card size="sm" className="min-h-[188px] border-border/70 bg-card/80">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              {title}
            </CardDescription>
            {badge ? (
              <Badge variant={badgeVariant} className="mt-2 font-mono text-[10px]">
                {badge}
              </Badge>
            ) : null}
          </div>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-none border"
            style={{ borderColor: color, color }}
          >
            <Icon size={18} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="mt-auto space-y-3">
        <div>
          <CardTitle className="font-mono text-3xl tracking-tight">{value}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
        {error ? (
          <div className="rounded-none border border-dashed border-destructive/40 px-3 py-2 text-xs text-destructive">
            {error}
          </div>
        ) : (
          <>
            <ChartContainer config={sparkConfig} className="h-14 w-full aspect-auto">
              <BarChart data={trendData} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent labelKey="label" hideIndicator />}
                />
                <Bar dataKey="value" fill={color} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ChartContainer>
            <p className="text-[11px] text-muted-foreground">{trendLabel}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export function KpiCards({ workiq, ado, github }: KpiCardsProps) {
  const workItems = ado.status === "ok" ? ado.data.workItems : []
  const workItemDistribution = getWorkItemDistribution(workItems)
  const workItemTotal = workItems.length
  const workItemActive = workItemDistribution.find((item) => item.bucket === "active")?.count ?? 0
  const workItemNew = workItemDistribution.find((item) => item.bucket === "new")?.count ?? 0

  const combinedPrs = getCombinedOpenPrCount(
    ado.status === "ok" ? ado.data : undefined,
    github.status === "ok" ? github.data : undefined
  )
  const reviewDistribution = getReviewDistribution(
    github.status === "ok" ? github.data.pullRequests : [],
    ado.status === "ok" ? ado.data.reviewPullRequests : []
  )
  const pendingReviews = reviewDistribution.find((item) => item.state === "pending")?.count ?? 0

  const pipelineDistribution = getCombinedPipelineDistribution(
    ado.status === "ok" ? ado.data.pipelineRuns : [],
    github.status === "ok" ? github.data.workflowRuns : []
  )
  const healthRate =
    pipelineDistribution.total > 0
      ? pipelineDistribution.succeeded / pipelineDistribution.total
      : 0
  const healthTone = getPipelineHealthTone(healthRate, pipelineDistribution.total)

  const emails = workiq.status === "ok" ? workiq.data.emails : []
  const emailStats = getEmailStats(emails)
  const meetings = workiq.status === "ok" ? workiq.data.meetings : []
  const todayMeetings = getTodayMeetings(meetings)
  const nextMeeting = getNextMeeting(meetings)

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
      <MetricCard
        title="Total Work Items"
        value={workItemTotal.toLocaleString()}
        description={ado.status === "ok" ? "ADO backlog currently in focus" : "ADO data unavailable"}
        badge={ado.status === "ok" ? `${workItemActive} active` : "ADO error"}
        badgeVariant={ado.status === "ok" ? "outline" : "destructive"}
        icon={Briefcase}
        color="var(--chart-1)"
        trendData={workItemDistribution.map((item) => ({ label: item.label, value: item.count }))}
        trendLabel={ado.status === "ok" ? `${workItemNew} new · ${workItemActive} active in current snapshot` : "Unable to calculate backlog mix"}
        error={ado.status === "error" ? ado.message : null}
      />

      <MetricCard
        title="Open PRs"
        value={combinedPrs.total.toLocaleString()}
        description="Combined GitHub + ADO review surface"
        badge={`${combinedPrs.ado} ADO · ${combinedPrs.github} GitHub`}
        badgeVariant="outline"
        icon={GitPullRequest}
        color="var(--chart-3)"
        trendData={reviewDistribution.map((item) => ({ label: item.label, value: item.count }))}
        trendLabel={`${pendingReviews} pending review across active queues`}
        error={ado.status === "error" && github.status === "error" ? "ADO and GitHub data are unavailable." : null}
      />

      <MetricCard
        title="Pipeline Health"
        value={`${pipelineDistribution.succeeded}/${pipelineDistribution.total}`}
        description="ADO pipelines and GitHub workflows"
        badge={healthTone.label}
        badgeVariant={healthTone.label === "At risk" ? "destructive" : "outline"}
        icon={ChartLine}
        color={healthTone.color}
        trendData={pipelineDistribution.items.map((item) => ({ label: item.label, value: item.count }))}
        trendLabel={pipelineDistribution.total > 0 ? `${Math.round(healthRate * 100)}% successful over the latest runs` : "No recent pipeline activity detected"}
        error={ado.status === "error" && github.status === "error" ? "Pipeline sources are unavailable." : null}
      />

      <MetricCard
        title="Unread Emails"
        value={emailStats.unread.toLocaleString()}
        description={workiq.status === "ok" ? "Inbox attention required" : "WorkIQ inbox unavailable"}
        badge={workiq.status === "ok" ? `${emailStats.unreadImportant} priority unread` : "WorkIQ error"}
        badgeVariant={emailStats.unreadImportant > 0 ? "destructive" : "outline"}
        icon={EnvelopeSimple}
        color="var(--chart-4)"
        trendData={[
          { label: "Read", value: emailStats.read },
          { label: "Unread", value: emailStats.unread },
          { label: "Important", value: emailStats.important },
        ]}
        trendLabel={workiq.status === "ok" ? `${emailStats.read} read · ${emailStats.important} marked important` : "Unable to summarize inbox"}
        error={workiq.status === "error" ? workiq.message : null}
      />

      <MetricCard
        title="Today’s Meetings"
        value={todayMeetings.length.toLocaleString()}
        description={todayMeetings.length > 0 ? "Scheduled for today" : "No meetings scheduled today"}
        badge={nextMeeting ? `Next ${formatTime(nextMeeting.startTime)}` : "No upcoming"}
        badgeVariant="outline"
        icon={CalendarDots}
        color="var(--chart-5)"
        trendData={(todayMeetings.length > 0 ? todayMeetings : meetings.slice(0, 5)).map((meeting) => ({
          label: formatTime(meeting.startTime),
          value: meeting.attendeeCount,
        }))}
        trendLabel={nextMeeting ? `${nextMeeting.title}` : "Calendar is clear for now"}
        error={workiq.status === "error" ? workiq.message : null}
      />
    </div>
  )
}
