"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { useRouter } from "next/navigation"

import { DashboardHeader } from "@/components/dashboard-header"
import { ThemeToggle } from "@/components/theme-toggle"
import { ActivityFeed } from "@/components/widgets/activity-feed"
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

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <DashboardHeader
        fetchedAt={fetchedAt}
        onRefresh={onManualRefresh}
        isRefreshing={isRefreshing}
        themeToggle={<ThemeToggle />}
      />

      <div className="space-y-6">
        <KpiCards workiq={workiq} ado={ado} github={github} />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <WorkItemChart ado={ado} />
          <PipelineChart ado={ado} github={github} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <PrReviewChart ado={ado} github={github} />
          <EmailGauge workiq={workiq} />
          <MeetingChart workiq={workiq} />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <ActivityFeed
            ado={ado}
            github={github}
            focusEmails={focusEmails}
            commsEmails={commsEmails}
            fetchedAt={fetchedAt}
          />
          <WorkItemsTable ado={ado} />
          <WorkItemPriorities ado={ado} hello={hello} />
        </div>
      </div>
    </div>
  )
}
