"use client"

import { Pie, PieChart, Cell } from "recharts"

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
import type { AdoData } from "@/types/ado"
import type { DataResult } from "@/types/dashboard"
import type { GitHubData } from "@/types/github"

import { getReviewDistribution } from "./dashboard-utils"
import { ChartGradientDefs, gradientFill } from "./chart-gradients"
import { EmptyPullRequests } from "./empty-states"

interface PrReviewChartProps {
  ado: DataResult<AdoData>
  github: DataResult<GitHubData>
}

const chartConfig: ChartConfig = {
  approved: { label: "Approved", color: "var(--chart-2)" },
  changes_requested: { label: "Changes requested", color: "var(--chart-5)" },
  pending: { label: "Pending", color: "var(--chart-3)" },
}

export function PrReviewChart({ ado, github }: PrReviewChartProps) {
  const distribution = getReviewDistribution(
    github.status === "ok" ? github.data.pullRequests : [],
    ado.status === "ok" ? ado.data.reviewPullRequests : []
  )
  const total = distribution.reduce((sum, item) => sum + item.count, 0)
  const pending = distribution.find((item) => item.state === "pending")?.count ?? 0

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              PR review status
            </CardDescription>
            <CardTitle className="mt-1">Approval posture</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              GitHub review states plus ADO review queue rolled into pending.
            </p>
          </div>
          <Badge variant={pending > 0 ? "outline" : "secondary"} className="font-mono text-[10px]">
            {pending} pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {ado.status === "error" && github.status === "error" ? (
          <div className="rounded-none border border-dashed border-destructive/40 px-3 py-4 text-sm text-destructive">
            Review sources are unavailable right now.
          </div>
        ) : total === 0 ? (
          <div className="flex h-[240px] items-center justify-center rounded-none border border-dashed border-border/70 text-sm text-muted-foreground">
            <EmptyPullRequests />
          </div>
        ) : (
          <>
            <ChartContainer config={chartConfig} className="mx-auto h-[240px] w-full max-w-[260px] aspect-auto">
              <PieChart>
                <ChartGradientDefs
                  prefix="pr"
                  colors={distribution.map((item) => item.fill)}
                  direction="vertical"
                  endOpacity={0.62}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="state" />} />
                <Pie
                  data={distribution}
                  dataKey="count"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {distribution.map((item) => (
                    <Cell key={item.state} fill={gradientFill("pr", item.fill)} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="-mt-[148px] mb-[92px] flex flex-col items-center justify-center">
              <span className="font-mono text-4xl">
                <AnimatedNumber value={total} />
              </span>
              <span className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                active PRs
              </span>
            </div>
          </>
        )}

        <div className="space-y-3">
          {distribution.map((item) => {
            const share = total > 0 ? Math.round((item.count / total) * 100) : 0

            return (
              <div key={item.state} className="flex items-center justify-between rounded-none border border-border/60 bg-background/60 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span>{item.label}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="font-mono text-foreground">{item.count}</span>
                  <span>{share}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
