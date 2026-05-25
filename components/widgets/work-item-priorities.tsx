"use client"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Sparkle } from "@phosphor-icons/react"
import type { AdoData, WorkItem } from "@/types/ado"
import type { HelloData, PriorityRanking } from "@/types/hello"
import type { DataResult } from "@/types/dashboard"
import { WorkItemDialog } from "@/components/work-item-dialog"
import { useState } from "react"

interface WorkItemPrioritiesProps {
  ado: DataResult<AdoData>
  hello: DataResult<HelloData>
}

function resolveWorkItem(id: number, items: WorkItem[]): WorkItem | undefined {
  return items.find((wi) => wi.id === id)
}

function AgentText({ children }: { children: string }) {
  const parts = children.split(/(\*\*[^*]+\*\*)/)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="text-foreground font-medium">{part.slice(2, -2)}</strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

export function WorkItemPriorities({ ado, hello }: WorkItemPrioritiesProps) {
  const [selectedWorkItem, setSelectedWorkItem] = useState<WorkItem | null>(null)

  if (hello.status === "error" || ado.status === "error") return null

  const today = hello.data.today
  const workItems = ado.data.workItems
  const adoBaseUrl = hello.data.adoBaseUrl

  const p0 = today.priorityRanking.filter((i) => i.priority === "P0")
  const p1 = today.priorityRanking.filter((i) => i.priority === "P1")
  const p2 = today.priorityRanking.filter((i) => i.priority === "P2")

  const openWorkItem = (wi: WorkItem) => setSelectedWorkItem(wi)

  return (
    <>
      <Card className="border-border/70 bg-card/80">
        <CardHeader>
          <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
            Agent prioritized
          </CardDescription>
          <CardTitle className="mt-1">Work Item Priorities</CardTitle>
          <p className="text-xs text-muted-foreground">
            AI-ranked priorities based on state, deadlines, and today&apos;s meetings.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { label: "P0 — Must Do", items: p0, color: "var(--chart-5)" },
            { label: "P1 — Should Do", items: p1, color: "var(--chart-3)" },
            { label: "P2 — Nice to Do", items: p2, color: "var(--chart-1)" },
          ].map((group) => (
            <section key={group.label}>
              <div className="flex items-center gap-2 mb-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: group.color }} />
                <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{group.label}</h3>
                <Badge variant="outline" className="ml-auto font-mono text-[10px]">{group.items.length}</Badge>
              </div>
              {group.items.length > 0 ? (
                <ul className="space-y-1">
                  {group.items.map((ranking) => {
                    const wi = resolveWorkItem(ranking.workItemId, workItems)
                    return (
                      <li key={ranking.workItemId}>
                        <button
                          onClick={() => wi && openWorkItem(wi)}
                          className="flex w-full items-center justify-between rounded-md p-2 hover:bg-muted transition-colors text-left cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm">{wi?.title ?? `Work Item #${ranking.workItemId}`}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Sparkle size={10} weight="fill" className="text-chart-1 shrink-0" />
                              <AgentText>{ranking.reason}</AgentText>
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-muted-foreground ml-2">
                            {wi ? `${wi.type} · ${wi.state}` : `#${ranking.workItemId}`}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground pl-5">None</p>
              )}
            </section>
          ))}
        </CardContent>
      </Card>
      <WorkItemDialog
        workItem={selectedWorkItem}
        open={!!selectedWorkItem}
        onOpenChange={(open) => { if (!open) setSelectedWorkItem(null) }}
        adoBaseUrl={adoBaseUrl}
      />
    </>
  )
}
