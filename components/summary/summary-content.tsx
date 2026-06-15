"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Brain, CalendarDots, EnvelopeSimple, ListChecks, Sparkle } from "@phosphor-icons/react"
import { ArrowLeftRight, CircleCheckBig, PartyPopper } from "lucide-react"
import { EmptyMeetings, EmptyWorkItems } from "@/components/widgets/empty-states"
import { AnimatedNumber } from "@/components/motion/animated-number"
import { Reveal, RevealItem } from "@/components/motion/reveal"
import { WorkItemDialog } from "@/components/work-item-dialog"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Cell,
  Label,
  Pie,
  PieChart,
} from "recharts"
import type { DataResult } from "@/types/dashboard"
import type { HelloData, FlowBlock, WeekDay, MeetingRecommendation } from "@/types/hello"
import type { AdoData, WorkItem } from "@/types/ado"
import type { WorkIQData } from "@/types/workiq"

interface SummaryContentProps {
  hello: DataResult<HelloData>
  ado: DataResult<AdoData>
  workiq: DataResult<WorkIQData>
}

function RecommendedBadge({ reason }: { reason?: string }) {
  const badge = (
    <Badge variant="secondary" className="font-mono text-[10px] cursor-default">
      <Sparkle className="mr-1 size-3" weight="fill" />
      Recommended
    </Badge>
  )

  if (!reason) return badge

  return (
    <Tooltip>
      <TooltipTrigger asChild>{badge}</TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-[280px] text-xs">
        <p>{reason}</p>
      </TooltipContent>
    </Tooltip>
  )
}

function AgentReasonTooltip({ reason, children }: { reason?: string; children: React.ReactNode }) {
  if (!reason) return <>{children}</>

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="cursor-default">{children}</span>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-[300px] text-xs">
        <p>{reason}</p>
      </TooltipContent>
    </Tooltip>
  )
}

const flowChartConfig: ChartConfig = {
  minutes: { label: "Hours" },
  "Deep Work": { label: "Deep Work", color: "var(--chart-2)" },
  Admin: { label: "Admin", color: "var(--chart-3)" },
  Meetings: { label: "Meetings", color: "var(--chart-1)" },
  Break: { label: "Break", color: "var(--chart-4)" },
}

const weekChartConfig: ChartConfig = {
  meetingHours: { label: "Meeting hours", color: "var(--chart-5)" },
}

const priorityColor: Record<string, string> = {
  P0: "var(--chart-5)",
  P1: "var(--chart-3)",
  P2: "var(--chart-1)",
  P3: "var(--muted-foreground)",
}

const flowTypeColor: Record<string, string> = {
  "deep-work": "var(--chart-2)",
  admin: "var(--chart-3)",
  meeting: "var(--chart-1)",
  break: "var(--chart-4)",
}

function getMinutes(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number)
  const [eh, em] = end.split(":").map(Number)
  return (eh * 60 + em) - (sh * 60 + sm)
}

function resolveWorkItem(id: number, workItems: WorkItem[]): WorkItem | undefined {
  return workItems.find((wi) => wi.id === id)
}

function AgentText({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-start gap-1.5 ${className ?? ""}`}>
      <Sparkle size={12} weight="fill" className="mt-0.5 shrink-0 text-chart-1" />
      <span>{children}</span>
    </span>
  )
}

/** Renders agent-written copy, bolding any **markdown** emphasis (usually key numbers). */
function AgentAnalysisText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold text-foreground">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  )
}

/** A compact at-a-glance metric for the summary hero, with an animated count-up. */
function StatPill({
  icon: Icon,
  label,
  value,
  decimals = 0,
  suffix = "",
  tone = "default",
}: {
  icon: React.ComponentType<{ size?: number; className?: string; weight?: "duotone" | "fill" }>
  label: string
  value: number
  decimals?: number
  suffix?: string
  tone?: "default" | "alert"
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-card/70 px-3 py-1.5 transition-colors hover:border-border">
      <Icon
        size={15}
        weight="duotone"
        className={tone === "alert" ? "text-destructive" : "text-muted-foreground"}
      />
      <span
        className={`font-mono text-sm font-semibold leading-none tabular-nums ${tone === "alert" ? "text-destructive" : ""}`}
      >
        <AnimatedNumber value={value} decimals={decimals} suffix={suffix} />
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

function FocusReasonCard({ reason }: { reason: string }) {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-md border border-dashed border-border/60 p-3 text-left transition-colors hover:bg-muted/50 cursor-pointer"
      >
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">Why this is your #1 priority</p>
        <div className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          <Sparkle size={12} weight="fill" className="mr-1.5 inline shrink-0 text-chart-1" style={{ verticalAlign: "middle" }} />
          <span>{reason}</span>
        </div>
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Why this is your #1 priority</SheetTitle>
            <SheetDescription>Agent reasoning for today&apos;s focus task</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-6">
            <p className="text-sm leading-relaxed text-muted-foreground"><AgentText>{reason}</AgentText></p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}

export function SummaryContent({ hello, ado, workiq }: SummaryContentProps) {
  if (hello.status === "error") {
    return (
      <div className="relative min-h-screen overflow-hidden bg-background p-4 lg:p-6">
        <div aria-hidden className="aurora" />
        <div aria-hidden className="dashboard-grid" />
        <div className="relative z-10">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-6" />
            <h1 className="text-2xl font-bold tracking-tight">Summary</h1>
          </div>
        </header>
        <Card className="mx-auto max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-4xl mb-4">🤖</p>
            <p className="text-lg font-semibold">No plan available yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Run the <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">plan-my-day</code> skill to generate your daily plan.
            </p>
          </CardContent>
        </Card>
        </div>
      </div>
    )
  }

  const { today } = hello.data
  const userName = (hello.data as any).userName ?? "there"
  const adoBaseUrl: string = (hello.data as any).adoBaseUrl ?? ""
  // Support both new `week` and legacy `restOfWeek` field name
  const week: WeekDay[] = (hello.data as any).week ?? (hello.data as any).restOfWeek ?? []
  const workItems = ado.status === "ok" ? ado.data.workItems : []

  // Dialog state for work item detail
  const [selectedWorkItem, setSelectedWorkItem] = React.useState<WorkItem | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)

  function openWorkItem(wi: WorkItem) {
    setSelectedWorkItem(wi)
    setDialogOpen(true)
  }

  // Flow time allocation
  const flowTypeMap = new Map<string, number>()
  for (const block of today.suggestedFlow) {
    const mins = getMinutes(block.startTime, block.endTime)
    flowTypeMap.set(block.type, (flowTypeMap.get(block.type) ?? 0) + mins)
  }
  const flowData = Array.from(flowTypeMap.entries()).map(([type, mins]) => ({
    type: type === "deep-work" ? "Deep Work" : type === "admin" ? "Admin" : type === "meeting" ? "Meetings" : "Break",
    minutes: mins,
    hours: +(mins / 60).toFixed(1),
    fill: flowTypeColor[type] ?? "var(--chart-4)",
  }))

  const totalDeepWork = flowTypeMap.get("deep-work") ?? 0
  const totalMeetings = flowTypeMap.get("meeting") ?? 0
  const totalHours = Array.from(flowTypeMap.values()).reduce((a, b) => a + b, 0) / 60

  // Get today's meetings from workiq.json
  const allMeetings = workiq.status === "ok" ? workiq.data.meetings : []
  const todayMeetings = allMeetings.filter((m) => {
    const meetingDate = new Date(m.startTime).toISOString().split("T")[0]
    return meetingDate === today.date
  })

  // Meeting recommendations and conflicts from hello.json
  const recommendations = today.meetingRecommendations ?? []
  const conflicts = today.conflicts ?? []

  function getRecommendation(title: string): MeetingRecommendation | undefined {
    return recommendations.find((r) => title.includes(r.meetingTitle) || r.meetingTitle.includes(title))
  }

  function isInConflict(title: string): string | undefined {
    for (const c of conflicts) {
      if (c.meetingTitles.some((t) => title.includes(t) || t.includes(title))) {
        return c.reason
      }
    }
    return undefined
  }

  // Week data — directly from skill output (full Mon–Fri)
  const fullWeek = week


  const weekData = fullWeek.map((d) => ({
    day: d.dayOfWeek.slice(0, 3),
    meetingHours: d.meetingHours,
    meetingCount: d.meetingCount,
    isPast: !!d.isPast,
    isToday: d.date === today.date,
    fill: d.meetingHours === 0 ? "var(--chart-2)" : d.meetingHours > 3 ? "var(--chart-5)" : "var(--chart-3)",
  }))

  // Group priorities
  const p0 = today.priorityRanking.filter((i) => i.priority === "P0")
  const p1 = today.priorityRanking.filter((i) => i.priority === "P1")
  const p2 = today.priorityRanking.filter((i) => i.priority === "P2")

  return (
    <div className="relative min-h-screen overflow-hidden bg-background p-4 lg:p-6">
      <div aria-hidden className="aurora" />
      <div aria-hidden className="dashboard-grid" />
      <div className="relative z-10">
        <Reveal>
      <RevealItem as="header" className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Summary</h1>
            <p className="text-sm text-muted-foreground">
              {today.dayOfWeek}, {new Date(today.date).toLocaleDateString("en-IE", { month: "long", day: "numeric", year: "numeric" })}
            </p>
          </div>
        </div>
        <Separator />
      </RevealItem>

      {/* Greeting hero */}
      <RevealItem as="section" className="mb-8">
        <div className="relative overflow-hidden rounded-xl border bg-card/60 px-5 py-5">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-chart-1/10 blur-3xl"
          />
          <div className="relative flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chart-1/10">
              <Sparkle size={20} weight="fill" className="text-chart-1" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold tracking-tight">{today.salutation}</p>
              <p className="text-sm text-muted-foreground">{today.greeting}</p>
              {today.agentAnalysis ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  <AgentAnalysisText text={today.agentAnalysis} />
                </p>
              ) : null}
            </div>
          </div>
          <div className="relative mt-4 flex flex-wrap gap-2">
            <StatPill icon={CalendarDots} label="Meetings today" value={todayMeetings.length} />
            <StatPill
              icon={Brain}
              label="Deep work"
              value={+(totalDeepWork / 60).toFixed(1)}
              decimals={1}
              suffix="h"
            />
            <StatPill
              icon={ListChecks}
              label="Must-do"
              value={p0.length}
              tone={p0.length > 0 ? "alert" : "default"}
            />
            <StatPill icon={EnvelopeSimple} label="Email actions" value={today.emailActions.length} />
          </div>
        </div>
      </RevealItem>

      {/* Charts Row */}
      <RevealItem className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Confirmed Meetings */}
        {(() => {
          const confirmedMeetings = todayMeetings.filter((m) => m.status === "accepted")
          return (
        <Card className="border-border/70">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-base">Confirmed Meetings</CardTitle>
              <CardDescription>Your accepted meetings today</CardDescription>
            </div>
            <Badge variant="outline" className="font-mono text-[10px]">
              {confirmedMeetings.length} meetings
            </Badge>
          </CardHeader>
          <CardContent>
            {confirmedMeetings.length === 0 ? (
              <EmptyMeetings />
            ) : (
              <ul className="space-y-0">
                {confirmedMeetings.map((meeting, idx, arr) => {
                  const rec = getRecommendation(meeting.title)
                  const conflictReason = isInConflict(meeting.title)
                  return (
                  <li key={meeting.id}>
                    <a
                      href={meeting.joinLink ?? meeting.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 rounded-md px-2 py-3 transition-colors hover:bg-muted"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background/60">
                        <CalendarDots className="size-5 text-muted-foreground" weight="duotone" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {meeting.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-muted-foreground">
                            {meeting.attendeeCount} attendees
                          </span>
                          {rec?.recommended && (
                            <Badge variant="secondary" className="gap-1 font-mono text-[10px]">
                              <Sparkle size={10} weight="fill" className="text-chart-1" />
                              Recommended
                            </Badge>
                          )}
                          {conflictReason && (
                            <Badge variant="destructive" className="font-mono text-[10px]">
                              Conflict
                            </Badge>
                          )}
                        </div>
                        {rec && (
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            <AgentText>{rec.reason}</AgentText>
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-sm text-muted-foreground" suppressHydrationWarning>
                          {new Date(meeting.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Dublin" })}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground" suppressHydrationWarning>
                          {new Date(meeting.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Dublin" })}
                        </p>
                      </div>
                    </a>
                    {idx < arr.length - 1 && <Separator />}
                  </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
          )
        })()}

        {/* Time Allocation Donut */}
        <Card className="flex flex-col border-border/70">
          <CardHeader className="flex flex-row items-start justify-between pb-0">
            <div>
              <CardTitle className="text-base">Time Allocation</CardTitle>
              <CardDescription>Suggested flow blocks for today</CardDescription>
            </div>
            <RecommendedBadge reason={today.flowRecommendationReason} />
          </CardHeader>
          <CardContent className="flex-1 pb-0">
            <ChartContainer
              config={flowChartConfig}
              className="mx-auto aspect-square max-h-[250px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={flowData}
                  dataKey="hours"
                  nameKey="type"
                  innerRadius={60}
                  strokeWidth={5}
                >
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        const totalHrs = +(flowData.reduce((s, d) => s + d.minutes, 0) / 60).toFixed(1)
                        return (
                          <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                            <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-bold">
                              {totalHrs}
                            </tspan>
                            <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 24} className="fill-muted-foreground">
                              Hours
                            </tspan>
                          </text>
                        )
                      }
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
          <CardFooter className="flex-col gap-2 text-sm">
            <div className="flex items-center gap-2 leading-none font-medium">
              <AnimatedNumber value={+(totalDeepWork / 60).toFixed(1)} decimals={1} suffix="h" /> deep work · <AnimatedNumber value={+(totalMeetings / 60).toFixed(1)} decimals={1} suffix="h" /> meetings
            </div>
            <div className="leading-none text-muted-foreground">
              <AgentText>{today.flowRecommendationReason ?? "Suggested by agent analysis"}</AgentText>
            </div>
          </CardFooter>
        </Card>

        {/* Focus Now — Top ADO Task */}
        <Card className="border-border/70">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-base">
                Focus Now
              </CardTitle>
              <CardDescription className="mt-1">Your #1 task for today</CardDescription>
            </div>
            <RecommendedBadge reason={today.priorityRanking[0]?.reason} />
          </CardHeader>
          <CardContent>
            {today.priorityRanking.length === 0 ? (
              <EmptyWorkItems />
            ) : (() => {
              const ranking = today.priorityRanking[0]
              const task = resolveWorkItem(ranking.workItemId, workItems)
              const deepWorkBlock = today.suggestedFlow.find(
                (b) => b.type === "deep-work" && b.relatedWorkItemId === ranking.workItemId
              )
              return (
                <div className="space-y-4">
                  <button
                    onClick={() => task && openWorkItem(task)}
                    className="block w-full rounded-lg border border-border/60 bg-background/60 p-4 transition-colors hover:bg-muted text-left cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={ranking.priority === "P0" ? "destructive" : "secondary"} className="font-mono text-[10px]">{ranking.priority}</Badge>
                      {task && (
                        <>
                          <Badge variant="outline" className="font-mono text-[10px]">{task.type}</Badge>
                          <Badge variant="outline" className="font-mono text-[10px]">{task.state}</Badge>
                        </>
                      )}
                    </div>
                    <p className="mt-3 text-sm font-medium leading-snug">{task?.title ?? `Work Item #${ranking.workItemId}`}</p>
                    {task?.description && (
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {task.description}
                      </p>
                    )}
                  </button>

                  <FocusReasonCard reason={today.focusReason ?? ranking.reason} />

                  {deepWorkBlock && (
                    <div className="rounded-md border border-border/60 p-3">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Scheduled deep work</p>
                      <p className="mt-1 font-mono text-sm font-bold">{deepWorkBlock.startTime}–{deepWorkBlock.endTime}</p>
                      <p className="text-xs text-muted-foreground">{getMinutes(deepWorkBlock.startTime, deepWorkBlock.endTime)} minutes allocated</p>
                    </div>
                  )}
                </div>
              )
            })()}
          </CardContent>
        </Card>
      </RevealItem>

      {/* Suggested Flow + Focus Task Row */}
      <RevealItem className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.6fr]">
        {/* Suggested Flow Timeline */}
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-base">
              Suggested Flow — Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {today.suggestedFlow.map((block, i) => {
                const wi = block.relatedWorkItemId ? resolveWorkItem(block.relatedWorkItemId, workItems) : undefined
                return (
                  <div key={i} className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/50">
                    <div className="h-full w-1 shrink-0 self-stretch rounded-full" style={{ backgroundColor: flowTypeColor[block.type], minHeight: 32 }} />
                    <div className="shrink-0 w-28">
                      <p className="font-mono text-sm font-bold">{block.startTime}–{block.endTime}</p>
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{block.type.replace("-", " ")}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{block.activity}</p>
                      <AgentReasonTooltip reason={block.reason}>
                        <p className="text-xs text-muted-foreground"><AgentText>{block.reason}</AgentText></p>
                      </AgentReasonTooltip>
                      {wi && (
                        <button
                          onClick={() => openWorkItem(wi)}
                          className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer text-left"
                        >
                          {wi.type} #{wi.id}: {wi.title} ↗
                        </button>
                      )}
                    </div>
                    <Badge variant="outline" className="shrink-0 font-mono text-[10px]">{getMinutes(block.startTime, block.endTime)}m</Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* This Week Overview */}
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-base">
              This Week
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ChartContainer config={weekChartConfig} className="h-[140px] w-full">
              <BarChart data={weekData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey="meetingHours" radius={[4, 4, 0, 0]} barSize={32}>
                  {weekData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} opacity={entry.isPast ? 0.35 : 1} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
            <Separator />
            <div className="space-y-3">
              {fullWeek.map((day) => {
                const isToday = day.date === today.date
                const isPast = !!day.isPast
                return (
                <div
                  key={day.date}
                  className={`flex items-start gap-3 rounded-md border p-3 ${isPast ? "opacity-40" : ""} ${isToday ? "border-primary/40 bg-primary/5" : ""}`}
                >
                  <div className="shrink-0 text-center">
                    <p className="font-mono text-lg font-bold">{day.dayOfWeek.slice(0, 3)}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(day.date + "T00:00:00").getDate()}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {isToday && <Badge className="font-mono text-[10px]">Today</Badge>}
                      <Badge variant={day.meetingCount === 0 ? "secondary" : "outline"} className="font-mono text-[10px]">
                        {day.meetingCount} meetings
                      </Badge>
                      {day.meetingHours > 0 && <Badge variant="outline" className="font-mono text-[10px]">{day.meetingHours}h</Badge>}
                      {!isPast && day.meetingCount === 0 && (
                        <Badge className="font-mono text-[10px] bg-chart-2/20 text-chart-2 border-chart-2/30">Deep work day</Badge>
                      )}
                    </div>
                    {day.focus && (
                      <AgentReasonTooltip reason={day.reason}>
                        <p className="mt-1 text-xs text-muted-foreground"><AgentText>{day.focus}</AgentText></p>
                      </AgentReasonTooltip>
                    )}
                  </div>
                </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </RevealItem>

      {/* Completed Today */}
      {(() => {
        const doneItems = (today.stateChanges ?? []).filter((sc) => sc.newState === "Done")
        if (doneItems.length === 0) return null
        return (
        <RevealItem><Card className="mt-6 border-chart-2/30 bg-chart-2/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PartyPopper className="h-4 w-4 text-chart-2" /> Completed Today
              <Badge variant="secondary" className="font-mono text-[10px]">{doneItems.length}</Badge>
            </CardTitle>
            <CardDescription>Items that moved to Done since your last plan</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {doneItems.map((sc) => (
                  <li key={sc.workItemId} className="flex items-center gap-3 rounded-md p-2">
                    <CircleCheckBig className="h-4 w-4 shrink-0 text-chart-2" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium line-through decoration-chart-2/50">{sc.title}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{sc.previousState} → {sc.newState}</p>
                    </div>
                  </li>
                ))}
            </ul>
          </CardContent>
        </Card>
        </RevealItem>
        )
      })()}

      {/* State Changes (non-Done) */}
      {(today.stateChanges ?? []).filter((sc) => sc.newState !== "Done").length > 0 && (
        <RevealItem><Card className="mt-4 border-border/70">
          <CardHeader>
            <CardTitle className="text-base">State Changes</CardTitle>
            <CardDescription>Work items that changed state since last run</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {(today.stateChanges ?? [])
                .filter((sc) => sc.newState !== "Done")
                .map((sc) => {
                  const wi = resolveWorkItem(sc.workItemId, workItems)
                  return (
                    <li key={sc.workItemId}>
                      <button
                        onClick={() => wi && openWorkItem(wi)}
                        className="flex w-full items-center gap-3 rounded-md p-2 hover:bg-muted transition-colors text-left cursor-pointer"
                      >
                        <ArrowLeftRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{sc.title}</p>
                          <p className="font-mono text-[10px] text-muted-foreground">
                            {sc.previousState} → <span className="text-foreground">{sc.newState}</span>
                          </p>
                        </div>
                      </button>
                    </li>
                  )
                })}
            </ul>
          </CardContent>
        </Card></RevealItem>
      )}

      {/* Email Actions */}
      {today.emailActions.length > 0 && (
        <RevealItem><Card className="mt-6 border-border/70">
          <CardHeader>
            <CardTitle className="text-base">Email Action Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {today.emailActions.map((email, i) => (
                <div key={i} className="flex items-start gap-3 rounded-md border p-3">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: email.urgency === "high" ? "var(--chart-5)" : email.urgency === "medium" ? "var(--chart-3)" : "var(--chart-4)" }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{email.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{email.action}</p>
                  </div>
                  <AgentReasonTooltip reason={(email as any).reason}>
                    <Badge variant={email.urgency === "high" ? "destructive" : "outline"} className="shrink-0 font-mono text-[10px] uppercase">{email.urgency}</Badge>
                  </AgentReasonTooltip>
                </div>
              ))}
            </div>
          </CardContent>
        </Card></RevealItem>
      )}
        </Reveal>

        <WorkItemDialog
          workItem={selectedWorkItem}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        />
      </div>
    </div>
  )
}
