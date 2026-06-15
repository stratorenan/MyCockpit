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
  CalendarDots,
  UsersThree,
  VideoCamera,
  Check,
  Warning,
  ArrowSquareOut,
} from "@phosphor-icons/react"
import type { DataResult } from "@/types/dashboard"
import type { WorkIQData, Meeting } from "@/types/workiq"
import { formatTime } from "@/components/widgets/dashboard-utils"
import { EmptyMeetings } from "@/components/widgets/empty-states"

interface MeetingsContentProps {
  workiq: DataResult<WorkIQData>
  fetchedAt: string | null
}

const statusConfig: Record<
  Meeting["status"],
  { label: string; color: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  accepted: { label: "Accepted", color: "var(--chart-2)", variant: "outline" },
  tentative: { label: "Tentative", color: "var(--chart-3)", variant: "outline" },
  declined: { label: "Declined", color: "var(--chart-5)", variant: "outline" },
  none: { label: "No RSVP", color: "var(--muted-foreground)", variant: "outline" },
}

function getMeetingDuration(meeting: Meeting): string {
  const start = new Date(meeting.startTime)
  const end = new Date(meeting.endTime)
  const diffMs = end.getTime() - start.getTime()
  const minutes = Math.round(diffMs / 60_000)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return remaining > 0 ? `${hours}h ${remaining}m` : `${hours}h`
}

function isMeetingPast(meeting: Meeting): boolean {
  return new Date(meeting.endTime).getTime() < Date.now()
}

function isMeetingInProgress(meeting: Meeting): boolean {
  const now = Date.now()
  return (
    new Date(meeting.startTime).getTime() <= now &&
    new Date(meeting.endTime).getTime() > now
  )
}

export function MeetingsContent({ workiq, fetchedAt }: MeetingsContentProps) {
  if (workiq.status === "error") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <PageHeader fetchedAt={fetchedAt} />
        <Card className="border-border/70 bg-card/80">
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">{workiq.message}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const meetings = [...workiq.data.meetings].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  )

  const accepted = meetings.filter((m) => m.status === "accepted").length
  const tentative = meetings.filter((m) => m.status === "tentative").length
  const upcoming = meetings.filter((m) => !isMeetingPast(m)).length

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <PageHeader fetchedAt={fetchedAt} />

      <div className="space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Total meetings" value={meetings.length} />
          <StatCard label="Accepted" value={accepted} color="var(--chart-2)" />
          <StatCard label="Tentative" value={tentative} color="var(--chart-3)" />
          <StatCard label="Upcoming" value={upcoming} color="var(--chart-1)" />
        </div>

        {/* Meeting list */}
        <Card className="border-border/70 bg-card/80">
          <CardHeader>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              Schedule
            </CardDescription>
            <CardTitle className="mt-1">Today&apos;s meetings</CardTitle>
          </CardHeader>
          <CardContent>
            {meetings.length === 0 ? (
              <div className="flex h-[200px] items-center justify-center">
                <EmptyMeetings />
              </div>
            ) : (
              <div className="space-y-3">
                {meetings.map((meeting) => {
                  const past = isMeetingPast(meeting)
                  const inProgress = isMeetingInProgress(meeting)
                  const config = statusConfig[meeting.status]

                  return (
                    <div
                      key={meeting.id}
                      className={`group relative flex items-start gap-4 rounded-lg border p-4 transition-colors ${
                        past
                          ? "border-border/40 bg-muted/30 opacity-60"
                          : inProgress
                            ? "border-primary/40 bg-primary/5"
                            : "border-border/70 bg-card/80 hover:border-border"
                      }`}
                    >
                      {/* Time column */}
                      <div className="flex w-20 shrink-0 flex-col items-center text-center">
                        <span className="font-mono text-lg font-bold">
                          {formatTime(meeting.startTime)}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {formatTime(meeting.endTime)}
                        </span>
                        <span className="mt-1 text-[10px] text-muted-foreground">
                          {getMeetingDuration(meeting)}
                        </span>
                      </div>

                      <Separator orientation="vertical" className="h-auto self-stretch" />

                      {/* Meeting info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium leading-snug">
                            {meeting.title}
                          </h3>
                          {inProgress && (
                            <Badge className="bg-primary text-primary-foreground text-[10px]">
                              In progress
                            </Badge>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <Badge
                            variant={config.variant}
                            className="font-mono text-[10px]"
                            style={{ borderColor: config.color, color: config.color }}
                          >
                            {config.label}
                          </Badge>

                          <span className="inline-flex items-center gap-1">
                            <UsersThree size={14} />
                            {meeting.attendeeCount} attendees
                          </span>
                        </div>

                        {/* Action buttons */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {meeting.joinLink && (
                            <Button size="sm" variant="default" asChild>
                              <a
                                href={meeting.joinLink}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <VideoCamera size={14} className="mr-1" />
                                Join
                              </a>
                            </Button>
                          )}
                          <Button size="sm" variant="outline" asChild>
                            <a
                              href={meeting.webUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ArrowSquareOut size={14} className="mr-1" />
                              Open in Outlook
                            </a>
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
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
          <h1 className="text-2xl font-bold tracking-tight">Meetings</h1>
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
