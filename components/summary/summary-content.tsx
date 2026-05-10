"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { CalendarDots, Sparkle } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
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
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts"
import type { DataResult } from "@/types/dashboard"
import type { HelloData, PriorityItem, FlowBlock, WeekDay } from "@/types/hello"

interface SummaryContentProps {
  result: DataResult<HelloData>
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

const priorityChartConfig: ChartConfig = {
  count: { label: "Items", color: "var(--chart-1)" },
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

export function SummaryContent({ result }: SummaryContentProps) {
  if (result.status === "error") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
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
              Run the <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">plan-my-day</code> prompt to generate your daily plan.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { today, restOfWeek } = result.data

  // Priority distribution for pie chart
  const priorityMap = new Map<string, number>()
  for (const item of today.priorities) {
    priorityMap.set(item.priority, (priorityMap.get(item.priority) ?? 0) + 1)
  }
  const priorityData = Array.from(priorityMap.entries()).map(([p, count]) => ({
    priority: p,
    count,
    fill: priorityColor[p] ?? "var(--chart-4)",
  }))

  // Flow time allocation for bar chart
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

  // Week meetings bar chart — full Mon–Fri with past days greyed out
  const todayDate = today.date
  const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  const todayDayIndex = dayOrder.indexOf(today.dayOfWeek)

  // Build full week: past days (grey, no data), today, rest of week
  const fullWeek: Array<{ date: string; dayOfWeek: string; meetingCount: number; meetingHours: number; focus: string; dueDates: string[]; isPast: boolean; isToday: boolean }> = []

  // Add past days (before today)
  for (let i = 0; i < todayDayIndex; i++) {
    const pastDate = new Date(todayDate)
    pastDate.setDate(pastDate.getDate() - (todayDayIndex - i))
    fullWeek.push({
      date: pastDate.toISOString().split("T")[0],
      dayOfWeek: dayOrder[i],
      meetingCount: 0,
      meetingHours: 0,
      focus: "",
      dueDates: [],
      isPast: true,
      isToday: false,
    })
  }

  // Add today
  const todayMeetingBlocks = today.schedule.filter((s) => s.type === "meeting")
  const todayMeetingHrs = +(todayMeetingBlocks.reduce((sum, m) => {
    const [sh, sm] = m.startTime.split(":").map(Number)
    const [eh, em] = m.endTime.split(":").map(Number)
    return sum + (eh * 60 + em - sh * 60 - sm)
  }, 0) / 60).toFixed(1)
  fullWeek.push({
    date: todayDate,
    dayOfWeek: today.dayOfWeek,
    meetingCount: todayMeetingBlocks.length,
    meetingHours: todayMeetingHrs,
    focus: "Today",
    dueDates: [],
    isPast: false,
    isToday: true,
  })

  // Add rest of week
  for (const d of restOfWeek) {
    fullWeek.push({ ...d, isPast: false, isToday: false })
  }

  const weekData = fullWeek.map((d) => ({
    day: d.dayOfWeek.slice(0, 3),
    meetingHours: d.meetingHours,
    meetingCount: d.meetingCount,
    isPast: d.isPast,
    isToday: d.isToday,
    fill: d.isPast
      ? "var(--muted-foreground)"
      : d.isToday
      ? "var(--chart-1)"
      : d.meetingHours === 0
      ? "var(--chart-2)"
      : d.meetingHours > 3
      ? "var(--chart-5)"
      : "var(--chart-3)",
  }))

  // Deep work % gauge
  const deepWorkPct = totalHours > 0 ? Math.round((totalDeepWork / 60 / totalHours) * 100) : 0

  const p0Items = today.priorities.filter((i) => i.priority === "P0")
  const p1Items = today.priorities.filter((i) => i.priority === "P1")
  const p2Items = today.priorities.filter((i) => i.priority === "P2")

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      {/* Header */}
      <header className="mb-8">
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
      </header>

      {/* Greeting */}
      <section className="mb-8">
        <div className="rounded-lg border bg-card/60 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl">
              ✨
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                Hello Renan! I&apos;ve analyzed your agenda and this is what I suggest you do.
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                You have <strong className="text-foreground">{today.schedule.filter(s => s.type === "meeting").length} meetings</strong>,{" "}
                <strong className="text-foreground">{p0Items.length} priority items</strong>, and{" "}
                <strong className="text-foreground">{today.emailActions.length} email action{today.emailActions.length !== 1 ? "s" : ""}</strong> today.
                {totalDeepWork > 0 && (
                  <> You have <strong className="text-foreground">{(totalDeepWork / 60).toFixed(1)}h of deep work</strong> available — make the most of it!</>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Row */}
      {/* Charts Row */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Confirmed Meetings */}
        <Card className="border-border/70">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-base">Confirmed Meetings</CardTitle>
              <CardDescription>Your accepted meetings today</CardDescription>
            </div>
            <Badge variant="outline" className="font-mono text-[10px]">
              {today.schedule.filter((b) => b.type === "meeting" && b.status !== "tentative").length} confirmed
            </Badge>
          </CardHeader>
          <CardContent>
            {(() => {
              const confirmed = today.schedule
                .filter((b) => b.type === "meeting" && b.status !== "tentative")
                .slice(0, 5)

              // Build set of recommended meeting titles from conflict recommendations
              const recommendedTitles = new Set<string>()
              for (const conflict of today.conflicts) {
                const rec = conflict.recommendation.toLowerCase()
                for (const mtg of confirmed) {
                  if (rec.includes("attend") && rec.toLowerCase().includes(mtg.title.toLowerCase().slice(0, 15))) {
                    recommendedTitles.add(mtg.title)
                  }
                }
              }

              if (confirmed.length === 0) {
                return <p className="text-sm text-muted-foreground">No confirmed meetings today.</p>
              }

              return (
                <ul className="space-y-0">
                  {confirmed.map((meeting, idx) => {
                    const isRecommended = recommendedTitles.has(meeting.title)
                    return (
                      <li key={idx}>
                        <div className="flex items-center gap-4 rounded-md px-2 py-3 transition-colors hover:bg-muted">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background/60">
                            <CalendarDots className="size-5 text-muted-foreground" weight="duotone" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                              {meeting.title}
                              {isRecommended && (
                                <span className="ml-2 inline-flex align-middle">
                                  <RecommendedBadge reason={meeting.recommendationReason} />
                                </span>
                              )}
                              {meeting.isConflict && (
                                <Badge variant="destructive" className="ml-2 align-middle font-mono text-[10px]">
                                  Conflict
                                </Badge>
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {meeting.attendeeCount ? `${meeting.attendeeCount} attendees` : "No attendee info"}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-sm text-muted-foreground">{meeting.startTime}</p>
                            <p className="font-mono text-xs text-muted-foreground">{meeting.endTime}</p>
                          </div>
                        </div>
                      {idx < confirmed.length - 1 && <Separator />}
                    </li>
                    )
                  })}
                </ul>
              )
            })()}
          </CardContent>
        </Card>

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
                        const totalMins = flowData.reduce((s, d) => s + d.minutes, 0)
                        const totalHrs = +(totalMins / 60).toFixed(1)
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-foreground text-3xl font-bold"
                            >
                              {totalHrs}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy || 0) + 24}
                              className="fill-muted-foreground"
                            >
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
              {+(totalDeepWork / 60).toFixed(1)}h deep work · {+(totalMeetings / 60).toFixed(1)}h meetings
            </div>
            <div className="leading-none text-muted-foreground">
              Based on your calendar and work item priorities
            </div>
          </CardFooter>
        </Card>

        {/* Top Priority Task */}
        <Card className="border-border/70">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-base">Top Priority</CardTitle>
              <CardDescription>Most important task for today</CardDescription>
            </div>
            <RecommendedBadge reason={today.topPriorityReason ?? p0Items[0]?.recommendationReason} />
          </CardHeader>
          <CardContent>
            {p0Items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No P0 tasks today — nice!</p>
            ) : (() => {
              const task = p0Items[0]
              return (
                <a
                  href={task.webUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block space-y-4"
                >
                  <div className="rounded-lg border border-border/60 bg-background/60 p-4 transition-colors hover:bg-muted">
                    <div className="flex items-center gap-2">
                      <Badge variant="destructive" className="font-mono text-[10px]">
                        {task.priority}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {task.type}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {task.state}
                      </Badge>
                    </div>
                    <p className="mt-3 text-sm font-medium leading-snug">{task.title}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{task.priorityLabel}</p>
                    {task.dueDate && (
                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        Due: {new Date(task.dueDate).toLocaleDateString("en-IE", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    )}
                  </div>

                  {p0Items.length > 1 && (
                    <div className="space-y-2">
                      <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                        {p0Items.length - 1} more P0 {p0Items.length - 1 === 1 ? "task" : "tasks"}
                      </p>
                      {p0Items.slice(1, 4).map((item) => (
                        <div key={item.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted transition-colors">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--chart-5)" }} />
                          <span className="truncate">{item.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </a>
              )
            })()}
          </CardContent>
        </Card>
      </div>

      {/* Suggested Flow Timeline */}
      <Card className="mb-6 border-border/70">
        <CardHeader>
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Suggested Flow — Today
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {today.suggestedFlow.map((block, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/50"
              >
                <div
                  className="h-full w-1 shrink-0 self-stretch rounded-full"
                  style={{ backgroundColor: flowTypeColor[block.type], minHeight: 32 }}
                />
                <div className="shrink-0 w-28">
                  <p className="font-mono text-sm font-bold">{block.startTime}–{block.endTime}</p>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{block.type.replace("-", " ")}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{block.activity}</p>
                  {block.relatedWorkItem && (
                    <a
                      href={today.priorities.find(p => p.id === block.relatedWorkItem)?.webUrl ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      ADO #{block.relatedWorkItem} ↗
                    </a>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className="shrink-0 font-mono text-[10px]"
                >
                  {getMinutes(block.startTime, block.endTime)}m
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bottom Row: Priorities + Week */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Priority List */}
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Work Item Priorities
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "P0 — Must Do", items: p0Items, color: "var(--chart-5)" },
              { label: "P1 — Should Do", items: p1Items, color: "var(--chart-3)" },
              { label: "P2 — Nice to Do", items: p2Items, color: "var(--chart-1)" },
            ].map((group) => (
              <section key={group.label}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: group.color }} />
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {group.label}
                  </h3>
                  <Badge variant="outline" className="ml-auto font-mono text-[10px]">{group.items.length}</Badge>
                </div>
                {group.items.length > 0 ? (
                  <ul className="space-y-1">
                    {group.items.map((item) => (
                      <li key={item.id}>
                        <a
                          href={item.webUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-md p-2 hover:bg-muted transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm">{item.title}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">{item.type} · {item.state}</p>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-muted-foreground">#{item.id}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground pl-5">None</p>
                )}
              </section>
            ))}
          </CardContent>
        </Card>

        {/* Week Overview */}
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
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
              {fullWeek.map((day) => (
                <div
                  key={day.date}
                  className={`flex items-start gap-3 rounded-md border p-3 ${day.isPast ? "opacity-40" : ""} ${day.isToday ? "border-primary/40 bg-primary/5" : ""}`}
                >
                  <div className="shrink-0 text-center">
                    <p className="font-mono text-lg font-bold">{day.dayOfWeek.slice(0, 3)}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(day.date + "T00:00:00").getDate()}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {day.isToday && (
                        <Badge className="font-mono text-[10px]">Today</Badge>
                      )}
                      <Badge variant={day.meetingCount === 0 ? "secondary" : "outline"} className="font-mono text-[10px]">
                        {day.meetingCount} meetings
                      </Badge>
                      {day.meetingHours > 0 && (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {day.meetingHours}h
                        </Badge>
                      )}
                      {!day.isPast && day.meetingCount === 0 && (
                        <Badge className="font-mono text-[10px] bg-chart-2/20 text-chart-2 border-chart-2/30">
                          Deep work day
                        </Badge>
                      )}
                    </div>
                    {day.focus && (
                      <p className="mt-1 text-xs text-muted-foreground">{day.focus}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Email Actions */}
      {today.emailActions.length > 0 && (
        <Card className="mt-6 border-border/70">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Email Action Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {today.emailActions.map((email, i) => (
                <div key={i} className="flex items-start gap-3 rounded-md border p-3">
                  <div
                    className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        email.urgency === "high" ? "var(--chart-5)" :
                        email.urgency === "medium" ? "var(--chart-3)" : "var(--chart-4)",
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{email.subject}</p>
                    <p className="text-xs text-muted-foreground">From: {email.sender}</p>
                    <p className="mt-1 text-xs">{email.action}</p>
                  </div>
                  <Badge
                    variant={email.urgency === "high" ? "destructive" : "outline"}
                    className="shrink-0 font-mono text-[10px] uppercase"
                  >
                    {email.urgency}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
