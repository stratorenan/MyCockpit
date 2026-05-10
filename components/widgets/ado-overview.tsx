"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { EmptyPullRequests } from "./empty-states"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Bar, BarChart, XAxis, Cell, Pie, PieChart } from "recharts"
import type { DataResult } from "@/types/dashboard"
import type { AdoData } from "@/types/ado"

interface AdoOverviewProps {
  result: DataResult<AdoData>
}

const pipelineChartConfig: ChartConfig = {
  value: { label: "Pipeline", color: "var(--chart-1)" },
}

const workItemChartConfig: ChartConfig = {
  count: { label: "Count", color: "var(--chart-2)" },
}

export function AdoOverview({ result }: AdoOverviewProps) {
  if (result.status === "error") {
    return (
      <Card>
        <CardHeader className="pb-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Azure DevOps
          </p>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">{result.message}</p>
        </CardContent>
      </Card>
    )
  }

  const { workItems, reviewPullRequests, createdPullRequests, pipelineRuns } =
    result.data

  const typeMap = new Map<string, number>()
  for (const wi of workItems) {
    typeMap.set(wi.type, (typeMap.get(wi.type) ?? 0) + 1)
  }
  const wiTypeData = Array.from(typeMap.entries()).map(([type, count], i) => ({
    type,
    count,
    fill: `var(--chart-${(i % 5) + 1})`,
  }))

  const pipelineData = pipelineRuns.slice(0, 5).map((run) => ({
    name: run.pipelineName.length > 15
      ? run.pipelineName.slice(0, 15) + "…"
      : run.pipelineName,
    status: run.status,
    value: 1,
  }))

  const statusColor: Record<string, string> = {
    succeeded: "var(--chart-2)",
    failed: "var(--chart-5)",
    running: "var(--chart-3)",
    canceled: "var(--chart-4)",
  }

  const succeededCount = pipelineRuns.filter(r => r.status === "succeeded").length

  return (
    <>
      {/* Sprint Progress Card */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Active Sprint
          </p>
          <p className="mt-1 font-mono text-4xl font-bold tracking-tight">
            {workItems.length}
          </p>
          <p className="text-sm text-muted-foreground">
            work items assigned
          </p>
          <Separator className="my-4" />
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Items</p>
              <p className="font-mono text-lg font-bold">{workItems.length}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Reviews</p>
              <p className="font-mono text-lg font-bold">{reviewPullRequests.length}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">My PRs</p>
              <p className="font-mono text-lg font-bold">{createdPullRequests.length}</p>
            </div>
          </div>
          {/* Work Item Type Donut */}
          {wiTypeData.length > 0 && (
            <>
              <Separator className="my-4" />
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Item Breakdown
              </p>
              <ChartContainer config={workItemChartConfig} className="mx-auto h-[100px] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="type" />} />
                  <Pie
                    data={wiTypeData}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={42}
                    paddingAngle={4}
                  />
                </PieChart>
              </ChartContainer>
            </>
          )}
        </CardContent>
      </Card>

      {/* Pipeline Status Card */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Pipeline Runs
          </p>
          <p className="mt-1 font-mono text-4xl font-bold tracking-tight">
            {succeededCount}/{pipelineRuns.length}
          </p>
          <p className="text-sm text-muted-foreground">
            passing
          </p>
          {pipelineData.length > 0 && (
            <ChartContainer config={pipelineChartConfig} className="mt-4 h-[100px] w-full">
              <BarChart data={pipelineData}>
                <XAxis dataKey="name" tick={{ fontSize: 9 }} className="fill-muted-foreground" interval={0} angle={-20} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={24}>
                  {pipelineData.map((entry, i) => (
                    <Cell key={i} fill={statusColor[entry.status] ?? "var(--chart-4)"} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
          <Separator className="my-4" />
          <ul className="space-y-2">
            {pipelineRuns.slice(0, 5).map((run) => (
              <li key={run.id}>
                <a
                  href={run.webUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-md p-1.5 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: statusColor[run.status] }} />
                    <span className="text-sm">{run.pipelineName}</span>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{run.duration}</span>
                </a>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* PR Review Queue Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              PR Review Queue
            </p>
            <Badge variant="destructive" className="font-mono text-xs">
              {reviewPullRequests.length}
            </Badge>
          </div>
          <ul className="mt-3 space-y-2">
            {reviewPullRequests.length > 0 ? (
              reviewPullRequests.map((pr) => (
                <li key={pr.id}>
                  <a
                    href={pr.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-md border p-3 hover:bg-muted transition-colors"
                  >
                    <p className="text-sm font-medium">{pr.title}</p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      by {pr.author} · {pr.repositoryName}
                    </p>
                  </a>
                </li>
              ))
            ) : (
              <EmptyPullRequests />
            )}
          </ul>
          {reviewPullRequests.length > 0 && (
            <Button variant="outline" className="mt-4 w-full font-mono text-xs" asChild>
              <a href={reviewPullRequests[0].webUrl.split("/pullrequest")[0]} target="_blank" rel="noopener noreferrer">
                View All in ADO
              </a>
            </Button>
          )}
        </CardContent>
      </Card>
    </>
  )
}
