"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { useRouter } from "next/navigation"

import { DashboardHeader, type FocusSignal } from "@/components/dashboard-header"
import { Reveal, RevealItem } from "@/components/motion/reveal"
import { ThemeToggle } from "@/components/theme-toggle"
import { ActivityFeed } from "@/components/widgets/activity-feed"
import {
  formatTime,
  getCombinedPipelineDistribution,
  getEmailStats,
  getNextMeeting,
  getPipelineHealthTone,
} from "@/components/widgets/dashboard-utils"
import { EmailGauge } from "@/components/widgets/email-gauge"
import { KpiCards } from "@/components/widgets/kpi-cards"
import { MeetingChart } from "@/components/widgets/meeting-chart"
import { PipelineChart } from "@/components/widgets/pipeline-chart"
import { PrReviewChart } from "@/components/widgets/pr-review-chart"
import { WorkItemChart } from "@/components/widgets/work-item-chart"
import { WorkItemsTable } from "@/components/widgets/work-items-table"
import { WorkItemPriorities } from "@/components/widgets/work-item-priorities"
import type { AdoData } from "@/types/ado"
import type { DataResult } from "@/types/dashboard"
import type { GitHubData } from "@/types/github"
import type { HelloData } from "@/types/hello"
import type { Email, WorkIQData } from "@/types/workiq"

const REFRESH_INTERVAL_MS = 5 * 60 * 1000

function timeSalutation(date: Date) {
  const hour = date.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function firstNameOf(name: string | undefined | null) {
  if (!name) return null
  const base = name.includes("@") ? name.split("@")[0] : name
  const first = base.split(/[\s.]+/)[0]
  if (!first) return null
  return first.charAt(0).toUpperCase() + first.slice(1)
}

interface DashboardContentProps {
  workiq: DataResult<WorkIQData>
  ado: DataResult<AdoData>
  github: DataResult<GitHubData>
  hello: DataResult<HelloData>
  focusEmails: Email[]
  commsEmails: Email[]
  fetchedAt: string | null
}

export function DashboardContent({
  workiq,
  ado,
  github,
  hello,
  focusEmails,
  commsEmails,
  fetchedAt,
}: DashboardContentProps) {
  const router = useRouter()
  const refreshing = useRef(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const doRefresh = useCallback(() => {
    if (refreshing.current) return
    refreshing.current = true
    setIsRefreshing(true)
    router.refresh()
    setTimeout(() => {
      refreshing.current = false
      setIsRefreshing(false)
    }, 2000)
  }, [router])

  const onManualRefresh = useCallback(() => {
    doRefresh()
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(doRefresh, REFRESH_INTERVAL_MS)
  }, [doRefresh])

  useEffect(() => {
    intervalRef.current = setInterval(doRefresh, REFRESH_INTERVAL_MS)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [doRefresh])

  const now = new Date()
  const helloData = hello.status === "ok" ? hello.data : null
  const firstName = firstNameOf(helloData?.userName)
  const salutation = timeSalutation(now)
  const greeting = firstName ? `${salutation}, ${firstName}` : salutation
  const dateLabel = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  const focus: FocusSignal[] = []

  if (helloData) {
    const mustDo = helloData.today.priorityRanking.filter(
      (item) => item.priority === "P0"
    ).length
    focus.push({
      id: "must-do",
      label: "Must-do today",
      value: String(mustDo),
      tone: mustDo > 0 ? "alert" : "good",
    })
  }

  if (workiq.status === "ok") {
    const stats = getEmailStats(workiq.data.emails)
    focus.push({
      id: "priority-email",
      label: "Priority unread",
      value: String(stats.unreadImportant),
      tone: stats.unreadImportant > 0 ? "alert" : "default",
    })
  }

  const pipelineDist = getCombinedPipelineDistribution(
    ado.status === "ok" ? ado.data.pipelineRuns : [],
    github.status === "ok" ? github.data.workflowRuns : []
  )
  if (pipelineDist.total > 0) {
    const rate = pipelineDist.succeeded / pipelineDist.total
    const label = getPipelineHealthTone(rate, pipelineDist.total).label
    focus.push({
      id: "pipelines",
      label: "Pipeline health",
      value: label === "At risk" ? "At risk" : `${Math.round(rate * 100)}%`,
      tone: label === "At risk" ? "alert" : label === "Healthy" ? "good" : "default",
    })
  }

  if (workiq.status === "ok") {
    const next = getNextMeeting(workiq.data.meetings)
    focus.push({
      id: "next-meeting",
      label: next ? "Next meeting" : "Calendar",
      value: next ? formatTime(next.startTime) : "Clear",
      tone: "default",
    })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background p-4 lg:p-6">
      <div aria-hidden className="aurora" />
      <div aria-hidden className="dashboard-grid" />
      {isRefreshing ? <div aria-hidden className="scan-line" /> : null}

      <div className="relative z-10">
        <Reveal>
          <RevealItem>
            <DashboardHeader
              greeting={greeting}
              dateLabel={dateLabel}
              fetchedAt={fetchedAt}
              focus={focus}
              onRefresh={onManualRefresh}
              isRefreshing={isRefreshing}
              themeToggle={<ThemeToggle />}
            />
          </RevealItem>
        </Reveal>

        <div className="space-y-6">
          <KpiCards workiq={workiq} ado={ado} github={github} />

          <Reveal className="space-y-6">
            <RevealItem className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <WorkItemChart ado={ado} />
              <PipelineChart ado={ado} github={github} />
            </RevealItem>

            <RevealItem className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <PrReviewChart ado={ado} github={github} />
              <EmailGauge workiq={workiq} />
              <MeetingChart workiq={workiq} />
            </RevealItem>

            <RevealItem className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <ActivityFeed
                ado={ado}
                github={github}
                focusEmails={focusEmails}
                commsEmails={commsEmails}
                fetchedAt={fetchedAt}
              />
              <WorkItemPriorities ado={ado} hello={hello} />
            </RevealItem>

            <RevealItem>
              <WorkItemsTable ado={ado} />
            </RevealItem>
          </Reveal>
        </div>
      </div>
    </div>
  )
}
