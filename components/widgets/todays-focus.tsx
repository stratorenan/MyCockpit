"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Bar, BarChart, XAxis, YAxis, Cell } from "recharts"
import type { DataResult } from "@/types/dashboard"
import type { WorkIQData, Email, Meeting } from "@/types/workiq"
import type { AdoData } from "@/types/ado"

interface TodaysFocusProps {
  workiqResult: DataResult<WorkIQData>
  adoResult: DataResult<AdoData>
  focusEmails: Email[]
}

const meetingChartConfig: ChartConfig = {
  attendees: { label: "Attendees", color: "var(--chart-1)" },
}

export function TodaysFocus({ workiqResult, adoResult, focusEmails }: TodaysFocusProps) {
  const meetings =
    workiqResult.status === "ok"
      ? workiqResult.data.meetings.slice(0, 3)
      : null
  const meetingError = workiqResult.status === "error" ? workiqResult.message : null

  const today = new Date().toISOString().split("T")[0]
  const dueWorkItems =
    adoResult.status === "ok"
      ? adoResult.data.workItems.filter(
          (wi) => wi.dueDate !== null && wi.dueDate <= today
        )
      : null
  const adoError = adoResult.status === "error" ? adoResult.message : null

  const meetingChartData = meetings?.map((m) => ({
    name: new Date(m.startTime).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    attendees: m.attendeeCount,
    title: m.title,
  }))

  return (
    <Card className="row-span-1">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Today&apos;s Focus
          </span>
          <div className="flex gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              {meetings?.length ?? 0} meetings
            </Badge>
            <Badge variant="outline" className="font-mono text-xs">
              {dueWorkItems?.length ?? 0} due
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Meeting Timeline Chart */}
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Meeting Load
          </h3>
          {meetingError ? (
            <p className="text-sm text-destructive">{meetingError}</p>
          ) : meetingChartData && meetingChartData.length > 0 ? (
            <>
              <ChartContainer config={meetingChartConfig} className="h-[100px] w-full">
                <BarChart data={meetingChartData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={50}
                    tick={{ fontSize: 11 }}
                    className="fill-muted-foreground"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="attendees" radius={[0, 4, 4, 0]} barSize={16}>
                    {meetingChartData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={`var(--chart-${(i % 5) + 1})`}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
              <ul className="mt-2 space-y-1">
                {meetings!.map((m: Meeting) => (
                  <li key={m.id}>
                    <a
                      href={m.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-md p-1.5 text-sm hover:bg-muted transition-colors"
                    >
                      <span className="truncate">{m.title}</span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">
                        {m.attendeeCount}p
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No meetings today</p>
          )}
        </section>

        <Separator />

        {/* Emails */}
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Priority Inbox
          </h3>
          {workiqResult.status === "error" ? (
            <p className="text-sm text-destructive">{workiqResult.message}</p>
          ) : focusEmails.length > 0 ? (
            <ul className="space-y-1">
              {focusEmails.map((e: Email) => (
                <li key={e.id}>
                  <a
                    href={e.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md p-1.5 hover:bg-muted transition-colors"
                  >
                    <div className="flex h-2 w-2 shrink-0 rounded-full" style={{
                      backgroundColor: e.isImportant
                        ? "var(--chart-5)"
                        : !e.isRead
                        ? "var(--chart-1)"
                        : "var(--muted)",
                    }} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{e.subject}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {e.senderName}
                      </p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No recent emails</p>
          )}
        </section>

        <Separator />

        {/* Due Work Items */}
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Due / Overdue
          </h3>
          {adoError ? (
            <p className="text-sm text-destructive">{adoError}</p>
          ) : dueWorkItems && dueWorkItems.length > 0 ? (
            <ul className="space-y-1">
              {dueWorkItems.map((wi) => (
                <li key={wi.id}>
                  <a
                    href={wi.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md p-1.5 hover:bg-muted transition-colors"
                  >
                    <Badge variant="outline" className="shrink-0 text-[10px] font-mono">
                      {wi.type}
                    </Badge>
                    <span className="truncate text-sm">{wi.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No work items due today
            </p>
          )}
        </section>
      </CardContent>
    </Card>
  )
}
