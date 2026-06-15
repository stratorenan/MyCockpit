"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis } from "recharts"

import { Badge } from "@/components/ui/badge"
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
import type { AdoData, PipelineRun } from "@/types/ado"
import type { DataResult } from "@/types/dashboard"
import type { GitHubData, WorkflowRun } from "@/types/github"

import {
  getCombinedPipelineDistribution,
  getPipelineHealthTone,
  PIPELINE_STATUS_COLORS,
  type PipelineStatusBucket,
} from "./dashboard-utils"
import { ChartGradientDefs, gradientFill } from "./chart-gradients"

interface PipelineChartProps {
  ado: DataResult<AdoData>
  github: DataResult<GitHubData>
}

const chartConfig: ChartConfig = {
  runs: { label: "Runs" },
  ado: { label: "Azure DevOps", color: "var(--chart-1)" },
  github: { label: "GitHub Actions", color: "var(--chart-3)" },
}

type SourceTab = "ado" | "github"

function normalizeStatus(run: PipelineRun | WorkflowRun): PipelineStatusBucket {
  if ("status" in run && "pipelineName" in run) {
    return run.status
  }
  const wf = run as WorkflowRun
  if (wf.conclusion === "success") return "succeeded"
  if (wf.conclusion === "failure") return "failed"
  return "canceled"
}

function buildRunData(
  adoRuns: PipelineRun[],
  githubRuns: WorkflowRun[],
  source: SourceTab
) {
  const runs = source === "ado" ? adoRuns : githubRuns

  return runs.slice(0, 12).map((run, i) => {
    const status = normalizeStatus(run)
    const name =
      source === "ado"
        ? (run as PipelineRun).pipelineName
        : (run as WorkflowRun).workflowName
    const shortName = name.length > 14 ? `${name.slice(0, 13)}…` : name
    return {
      key: `${source}-${i}`,
      name: shortName,
      value: 1,
      status,
      fill: PIPELINE_STATUS_COLORS[status],
    }
  })
}

export function PipelineChart({ ado, github }: PipelineChartProps) {
  const hasAdo = ado.status === "ok"
  const hasGithub = github.status === "ok"

  const [activeTab, setActiveTab] = React.useState<SourceTab>(
    hasAdo ? "ado" : "github"
  )

  if (!hasAdo && !hasGithub) {
    return (
      <Card className="border-border/70 bg-card/80">
        <CardHeader>
          <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
            Pipeline activity
          </CardDescription>
          <CardTitle>Delivery signals unavailable</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-destructive">
          {ado.status === "error" && <p>{ado.message}</p>}
          {github.status === "error" && <p>{github.message}</p>}
        </CardContent>
      </Card>
    )
  }

  const distribution = getCombinedPipelineDistribution(
    hasAdo ? ado.data.pipelineRuns : [],
    hasGithub ? github.data.workflowRuns : []
  )
  const rate =
    distribution.total > 0 ? distribution.succeeded / distribution.total : 0
  const tone = getPipelineHealthTone(rate, distribution.total)

  const adoRuns = hasAdo ? ado.data.pipelineRuns : []
  const githubRuns = hasGithub ? github.data.workflowRuns : []
  const runData = buildRunData(adoRuns, githubRuns, activeTab)

  const totals = {
    ado: adoRuns.length,
    github: githubRuns.length,
  }

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
            Pipeline activity
          </CardDescription>
          <CardTitle className="mt-1">Run status overview</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Recent pipeline & workflow runs across delivery sources.
          </p>
        </div>
        <div className="flex">
          {(["ado", "github"] as const).map((tab) => {
            const available = tab === "ado" ? hasAdo : hasGithub
            return (
              <button
                key={tab}
                disabled={!available}
                data-active={activeTab === tab}
                className="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 disabled:opacity-40 sm:border-l sm:border-t-0 sm:px-8 sm:py-6"
                onClick={() => setActiveTab(tab)}
              >
                <span className="text-xs text-muted-foreground">
                  {chartConfig[tab].label}
                </span>
                <span className="text-lg font-bold leading-none font-mono sm:text-3xl">
                  {totals[tab].toLocaleString()}
                </span>
              </button>
            )
          })}
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:p-6 sm:pt-4">
        {runData.length === 0 ? (
          <div className="flex h-[250px] items-center justify-center rounded-none border border-dashed border-border/70 text-sm text-muted-foreground">
            No runs from {activeTab === "ado" ? "Azure DevOps" : "GitHub Actions"}.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <BarChart
              accessibilityLayer
              data={runData}
              margin={{ left: 12, right: 12 }}
            >
              <CartesianGrid vertical={false} />
              <ChartGradientDefs
                prefix="pl"
                colors={runData.map((entry) => entry.fill)}
                direction="vertical"
              />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
                tick={{ fontSize: 10 }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    className="w-[160px]"
                    labelKey="name"
                    hideIndicator
                  />
                }
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                <LabelList
                  dataKey="status"
                  position="top"
                  offset={6}
                  className="fill-muted-foreground"
                  fontSize={9}
                />
                {runData.map((entry) => (
                  <Cell key={entry.key} fill={gradientFill("pl", entry.fill)} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 border-t px-6 py-4 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: tone.color }}
          />
          {tone.label} — {Math.round(rate * 100)}% success rate
          <Badge variant={tone.label === "At risk" ? "destructive" : "outline"} className="ml-auto font-mono text-[10px]">
            {distribution.total} total
          </Badge>
        </div>
        <div className="leading-none text-muted-foreground">
          {distribution.sources.ado} ADO pipelines · {distribution.sources.github} GitHub workflows
        </div>
      </CardFooter>
    </Card>
  )
}
