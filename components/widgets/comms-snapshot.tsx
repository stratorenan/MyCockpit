"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ChartContainer,
  type ChartConfig,
} from "@/components/ui/chart"
import { RadialBarChart, RadialBar, PolarAngleAxis } from "recharts"
import type { DataResult } from "@/types/dashboard"
import type { WorkIQData, Email } from "@/types/workiq"
import { EmptyUnreadEmails, EmptyUpcomingMeetings, EmptyImportantEmails } from "./empty-states"

interface CommsSnapshotProps {
  workiqResult: DataResult<WorkIQData>
  filteredEmails: Email[]
}

const radialConfig: ChartConfig = {
  unread: { label: "Unread", color: "var(--chart-5)" },
}

export function CommsSnapshot({ workiqResult, filteredEmails }: CommsSnapshotProps) {
  if (workiqResult.status === "error") {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Comms Snapshot
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">{workiqResult.message}</p>
        </CardContent>
      </Card>
    )
  }

  const unreadEmails = filteredEmails.filter((e) => !e.isRead)
  const importantEmails = filteredEmails.filter((e) => e.isImportant).slice(0, 3)
  const nextMeeting = workiqResult.data.meetings[0] ?? null
  const totalEmails = filteredEmails.length
  const unreadPct = totalEmails > 0 ? Math.round((unreadEmails.length / totalEmails) * 100) : 0

  const radialData = [{ name: "unread", value: unreadPct, fill: "var(--chart-5)" }]

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Comms Snapshot
          </span>
          {importantEmails.length > 0 && (
            <Badge variant="destructive" className="font-mono text-xs">
              {importantEmails.length} important
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Unread Gauge + Next Meeting */}
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <ChartContainer config={radialConfig} className="h-[90px] w-[90px]">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="70%"
                outerRadius="100%"
                data={radialData}
                startAngle={180}
                endAngle={0}
              >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" cornerRadius={8} />
              </RadialBarChart>
            </ChartContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold font-mono">{unreadEmails.length}</span>
              <span className="text-[9px] uppercase tracking-widest text-muted-foreground">Unread</span>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            {nextMeeting ? (
              <a
                href={nextMeeting.joinLink ?? nextMeeting.webUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border p-3 hover:bg-muted transition-colors"
              >
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Next Meeting</p>
                <p className="text-sm font-medium truncate">{nextMeeting.title}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {new Date(nextMeeting.startTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                    timeZone: "Europe/Dublin",
                  })}
                  {nextMeeting.joinLink && (
                    <Badge variant="secondary" className="ml-2 text-[10px]">
                      Join
                    </Badge>
                  )}
                </p>
              </a>
            ) : (
              <div className="rounded-lg border p-3">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Next Meeting</p>
                <EmptyUpcomingMeetings />
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Unread Emails */}
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Unread
          </h3>
          {unreadEmails.length > 0 ? (
            <ul className="space-y-1">
              {unreadEmails.slice(0, 5).map((e) => (
                <li key={e.id}>
                  <a
                    href={e.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-md p-1.5 hover:bg-muted transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm">{e.subject}</p>
                      <p className="text-xs text-muted-foreground">{e.senderName}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {new Date(e.receivedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                        timeZone: "Europe/Dublin",
                      })}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyUnreadEmails />
          )}
        </section>

        <Separator />

        {/* Important Emails */}
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Important
          </h3>
          {importantEmails.length > 0 ? (
            <ul className="space-y-1">
              {importantEmails.map((e) => (
                <li key={e.id}>
                  <a
                    href={e.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md p-1.5 hover:bg-muted transition-colors"
                  >
                    <div className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: "var(--chart-5)" }} />
                    <div className="min-w-0">
                      <p className="truncate text-sm">{e.subject}</p>
                      <p className="text-xs text-muted-foreground">{e.senderName}</p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyImportantEmails />
          )}
        </section>
      </CardContent>
    </Card>
  )
}
