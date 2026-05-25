"use client"

import { useState } from "react"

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { WorkItemDialog } from "@/components/work-item-dialog"
import type { DataResult } from "@/types/dashboard"
import type { AdoData, WorkItem } from "@/types/ado"
import {
  WORK_ITEM_BUCKET_COLORS,
  WORK_ITEM_BUCKET_LABELS,
  normalizeWorkItemState,
  getWorkItemDistribution,
} from "@/components/widgets/dashboard-utils"
import { EmptyWorkItemsTable } from "@/components/widgets/empty-states"

interface WorkItemsContentProps {
  ado: DataResult<AdoData>
  fetchedAt: string | null
}

const stateWeight: Record<string, number> = {
  active: 0,
  review: 1,
  todo: 2,
  new: 3,
  resolved: 4,
  closed: 5,
}

export function WorkItemsContent({ ado, fetchedAt }: WorkItemsContentProps) {
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  if (ado.status === "error") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <PageHeader fetchedAt={fetchedAt} />
        <Card className="border-border/70 bg-card/80">
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">{ado.message}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const workItems = [...ado.data.workItems].sort((a, b) => {
    const aState = normalizeWorkItemState(a.state)
    const bState = normalizeWorkItemState(b.state)
    return stateWeight[aState] - stateWeight[bState]
  })

  const distribution = getWorkItemDistribution(ado.data.workItems)
  const activeDistribution = distribution.filter((d) => d.count > 0)

  function handleRowClick(item: WorkItem) {
    setSelectedItem(item)
    setDrawerOpen(true)
  }

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <PageHeader fetchedAt={fetchedAt} />

      <div className="space-y-6">
        {/* State distribution summary */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {distribution.map((bucket) => (
            <Card key={bucket.bucket} className="border-border/70 bg-card/80">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: bucket.fill }}
                  />
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {bucket.label}
                  </p>
                </div>
                <p
                  className="mt-1 font-mono text-2xl font-bold"
                  style={{ color: bucket.fill }}
                >
                  {bucket.count}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Work items table */}
        <Card className="border-border/70 bg-card/80">
          <CardHeader>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              Azure DevOps
            </CardDescription>
            <CardTitle className="mt-1">All work items</CardTitle>
            <p className="text-xs text-muted-foreground">
              {workItems.length} items assigned to you. Click a row to see details.
            </p>
          </CardHeader>
          <CardContent>
            {workItems.length === 0 ? (
              <div className="flex h-[200px] items-center justify-center">
                <EmptyWorkItemsTable />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead className="w-24">State</TableHead>
                    <TableHead className="w-40">Type</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden lg:table-cell">Iteration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workItems.map((item) => {
                    const bucket = normalizeWorkItemState(item.state)
                    const color = WORK_ITEM_BUCKET_COLORS[bucket]

                    return (
                      <TableRow
                        key={item.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                        onClick={() => handleRowClick(item)}
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {item.id}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px]"
                            style={{ borderColor: color, color }}
                          >
                            {WORK_ITEM_BUCKET_LABELS[bucket]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className="max-w-[11rem] truncate text-[10px]"
                          >
                            {item.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <span className="font-medium">{item.title}</span>
                          {item.description && (
                            <span className="mt-1 block text-[11px] text-muted-foreground line-clamp-1">
                              {item.description}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <span className="text-xs text-muted-foreground">
                            {item.iterationPath.split("\\").at(-1)}
                          </span>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <WorkItemDialog
        workItem={selectedItem}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </div>
  )
}

function PageHeader({ fetchedAt }: { fetchedAt: string | null }) {
  const formattedTime = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Dublin",
      })
    : null

  return (
    <header className="mb-6">
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Work Items</h1>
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
