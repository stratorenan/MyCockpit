"use client"

import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts"

import { Badge } from "@/components/ui/badge"
import { AnimatedNumber } from "@/components/motion/animated-number"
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
import type { DataResult } from "@/types/dashboard"
import type { WorkIQData } from "@/types/workiq"

import { getEmailStats } from "./dashboard-utils"
import { ChartGradientDefs, gradientFill } from "./chart-gradients"

interface EmailGaugeProps {
  workiq: DataResult<WorkIQData>
}

const chartConfig: ChartConfig = {
  read: { label: "Read", color: "var(--chart-2)" },
}

export function EmailGauge({ workiq }: EmailGaugeProps) {
  if (workiq.status === "error") {
    return (
      <Card className="border-border/70 bg-card/80">
        <CardHeader>
          <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
            Email volume
          </CardDescription>
          <CardTitle>Inbox unavailable</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">{workiq.message}</p>
        </CardContent>
      </Card>
    )
  }

  const stats = getEmailStats(workiq.data.emails)
  const readPercent = stats.total > 0 ? Math.round((stats.read / stats.total) * 100) : 0
  const chartData = [
    { name: "read", value: readPercent, fill: gradientFill("eg", "var(--chart-2)") },
  ]

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader>
        <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
          Email volume
        </CardDescription>
        <CardTitle className="mt-1">Read vs unread ratio</CardTitle>
        <p className="text-xs text-muted-foreground">
          Gauge tracks how much of the inbox has been processed in the latest snapshot.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {stats.total === 0 ? (
          <div className="flex h-[220px] items-center justify-center rounded-none border border-dashed border-border/70 text-sm text-muted-foreground">
            No email volume available.
          </div>
        ) : (
          <div className="relative mx-auto h-[220px] w-full max-w-[240px]">
            <ChartContainer config={chartConfig} className="h-full w-full aspect-auto">
              <RadialBarChart
                data={chartData}
                innerRadius="72%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
              >
                <ChartGradientDefs
                  prefix="eg"
                  colors={["var(--chart-2)"]}
                  direction="vertical"
                  endOpacity={0.55}
                />
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <RadialBar dataKey="value" cornerRadius={10} background />
              </RadialBarChart>
            </ChartContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-4xl">
                <AnimatedNumber value={readPercent} suffix="%" />
              </span>
              <span className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                read
              </span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-none border border-border/60 bg-background/60 p-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              Unread
            </p>
            <p className="mt-2 font-mono text-2xl">{stats.unread}</p>
          </div>
          <div className="rounded-none border border-border/60 bg-background/60 p-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              Important
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-mono text-2xl">{stats.important}</span>
              <Badge variant={stats.unreadImportant > 0 ? "destructive" : "outline"} className="font-mono text-[10px]">
                {stats.unreadImportant} unread
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
