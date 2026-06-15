"use client"

import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import { Badge } from "@/components/ui/badge"
import { AnimatedNumber } from "@/components/motion/animated-number"
import { ChartGradientDefs, gradientFill } from "./chart-gradients"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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

import { getWorkItemDistribution } from "./dashboard-utils"

interface WorkItemChartProps {
  ado: DataResult<AdoData>
}

const chartConfig: ChartConfig = {
  count: { label: "Work items", color: "var(--chart-1)" },
  label: { color: "var(--background)" },
}

export function WorkItemChart({ ado }: WorkItemChartProps) {
  if (ado.status === "error") {
    return (
      <Card className="border-border/70 bg-card/80">
        <CardHeader>
          <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
            Work item distribution
          </CardDescription>
          <CardTitle>ADO work items unavailable</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">{ado.message}</p>
        </CardContent>
      </Card>
    )
  }

  const distribution = getWorkItemDistribution(ado.data.workItems)
  const barData = distribution.map((item) => ({
    ...item,
    fill: gradientFill("wi", item.fill),
  }))
  const total = ado.data.workItems.length
  const activeCount = distribution.find((d) => d.bucket === "active")?.count ?? 0
  const resolvedCount = distribution.find((d) => d.bucket === "resolved")?.count ?? 0
  const activeRate = total > 0 ? Math.round((activeCount / total) * 100) : 0

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              Work item distribution
            </CardDescription>
            <CardTitle className="mt-1 font-mono text-3xl">
              <AnimatedNumber value={total} />
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              items across {distribution.filter((d) => d.count > 0).length} states
            </p>
          </div>
          <Badge variant="outline" className="font-mono text-[10px]">
            {activeRate}% active
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[240px] w-full">
          <BarChart
            accessibilityLayer
            data={barData}
            layout="vertical"
            margin={{ right: 32 }}
          >
            <ChartGradientDefs
              prefix="wi"
              colors={distribution.map((item) => item.fill)}
              direction="horizontal"
            />
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="label"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
            />
            <XAxis dataKey="count" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar dataKey="count" radius={4}>
              <LabelList
                dataKey="label"
                position="insideLeft"
                offset={8}
                className="fill-[--color-label]"
                fontSize={12}
                fontWeight={500}
              />
              <LabelList
                dataKey="count"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                fontFamily="var(--font-mono)"
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {activeCount} active · {resolvedCount} resolved in current sprint
        </div>
        <div className="leading-none text-muted-foreground">
          Breakdown of assigned work items by lifecycle state
        </div>
      </CardFooter>
    </Card>
  )
}
