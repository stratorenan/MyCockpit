"use client"

import {
  CalendarDots,
  Users,
  VideoCamera,
  Clock,
  ArrowSquareOut,
} from "@phosphor-icons/react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { DataResult } from "@/types/dashboard"
import type { Meeting, WorkIQData } from "@/types/workiq"

import { formatTime, formatRelativeTime, getUpcomingMeetings } from "./dashboard-utils"
import { EmptyMeetings } from "./empty-states"

interface MeetingChartProps {
  workiq: DataResult<WorkIQData>
}

function MeetingIcon({ meeting }: { meeting: Meeting }) {
  const hasJoinLink = !!meeting.joinLink
  const Icon = hasJoinLink ? VideoCamera : CalendarDots
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background/60">
      <Icon className="size-5 text-muted-foreground" weight="duotone" />
    </div>
  )
}

function formatMeetingDate(startTime: string): string {
  const date = new Date(startTime)
  const now = new Date()
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const isTomorrow =
    date.getFullYear() === tomorrow.getFullYear() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getDate() === tomorrow.getDate()

  const time = formatTime(startTime)

  if (isToday) return `Today, ${time}`
  if (isTomorrow) return `Tomorrow, ${time}`

  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Dublin",
  }).format(date)
}

export function MeetingChart({ workiq }: MeetingChartProps) {
  if (workiq.status === "error") {
    return (
      <Card className="border-border/70 bg-card/80">
        <CardHeader>
          <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
            Next meetings
          </CardDescription>
          <CardTitle>Calendar unavailable</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">{workiq.message}</p>
        </CardContent>
      </Card>
    )
  }

  const upcoming = getUpcomingMeetings(workiq.data.meetings).slice(0, 6)

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-base">Next Meetings</CardTitle>
          <CardDescription className="mt-1 text-xs">
            Your upcoming schedule.
          </CardDescription>
        </div>
        {upcoming.length > 0 && upcoming[0].joinLink && (
          <Button variant="outline" size="sm" className="font-mono text-xs" asChild>
            <a href={upcoming[0].joinLink} target="_blank" rel="noopener noreferrer">
              Join Next
            </a>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {upcoming.length === 0 ? (
          <div className="flex h-[220px] items-center justify-center rounded-none border border-dashed border-border/70 text-sm text-muted-foreground">
            <EmptyMeetings />
          </div>
        ) : (
          <ul className="space-y-0">
            {upcoming.map((meeting, idx) => (
              <li key={meeting.id}>
                <a
                  href={meeting.joinLink ?? meeting.webUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-md px-2 py-3 transition-colors hover:bg-muted"
                >
                  <MeetingIcon meeting={meeting} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{meeting.title}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3" />
                        {meeting.attendeeCount} attendees
                      </span>
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm text-muted-foreground">
                      {formatMeetingDate(meeting.startTime)}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatRelativeTime(meeting.startTime)}
                    </p>
                  </div>

                  <ArrowSquareOut className="size-4 shrink-0 text-muted-foreground/50" />
                </a>
                {idx < upcoming.length - 1 && <Separator />}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

