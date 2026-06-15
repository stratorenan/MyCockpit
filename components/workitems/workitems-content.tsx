"use client"

import { useMemo, useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"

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
import { Reveal, RevealItem } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"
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

function sortByState(left: WorkItem, right: WorkItem) {
  return (
    stateWeight[normalizeWorkItemState(left.state)] -
    stateWeight[normalizeWorkItemState(right.state)]
  )
}

interface ParentGroup {
  parent: WorkItem
  children: WorkItem[]
}

interface GroupedWorkItems {
  groups: ParentGroup[]
  orphans: WorkItem[]
}

function groupByParent(workItems: WorkItem[]): GroupedWorkItems {
  const byId = new Map(workItems.map((item) => [item.id, item]))
  const childrenByParent = new Map<number, WorkItem[]>()
  const parents = new Set<number>()
  const orphans: WorkItem[] = []

  for (const item of workItems) {
    const parentId = item.parentId ?? null

    if (parentId != null && byId.has(parentId)) {
      parents.add(parentId)
      const bucket = childrenByParent.get(parentId) ?? []
      bucket.push(item)
      childrenByParent.set(parentId, bucket)
    }
  }

  const groups: ParentGroup[] = []

  for (const item of workItems) {
    if (parents.has(item.id)) {
      groups.push({
        parent: item,
        children: (childrenByParent.get(item.id) ?? []).sort(sortByState),
      })
      continue
    }

    const parentId = item.parentId ?? null
    if (parentId != null && byId.has(parentId)) {
      continue
    }

    orphans.push(item)
  }

  groups.sort((left, right) => sortByState(left.parent, right.parent))
  orphans.sort(sortByState)

  return { groups, orphans }
}

export function WorkItemsContent({ ado, fetchedAt }: WorkItemsContentProps) {
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsedParents, setCollapsedParents] = useState<Set<number>>(
    () => new Set()
  )

  const grouped = useMemo<GroupedWorkItems | null>(() => {
    if (ado.status !== "ok") return null
    return groupByParent(ado.data.workItems)
  }, [ado])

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

  const distribution = getWorkItemDistribution(ado.data.workItems)
  const totalItems = ado.data.workItems.length
  const groups = grouped?.groups ?? []
  const orphans = grouped?.orphans ?? []

  function toggleParent(parentId: number) {
    setCollapsedParents((prev) => {
      const next = new Set(prev)
      if (next.has(parentId)) {
        next.delete(parentId)
      } else {
        next.add(parentId)
      }
      return next
    })
  }

  function handleRowClick(item: WorkItem) {
    setSelectedItem(item)
    setDrawerOpen(true)
  }

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <PageHeader fetchedAt={fetchedAt} />

      <Reveal className="space-y-6">
        {/* State distribution summary */}
        <RevealItem className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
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
        </RevealItem>

        {/* Work items table */}
        <RevealItem>
        <Card className="border-border/70 bg-card/80">
          <CardHeader>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              Azure DevOps
            </CardDescription>
            <CardTitle className="mt-1">All work items</CardTitle>
            <p className="text-xs text-muted-foreground">
              {totalItems} items assigned to you, grouped by parent PBI. Click a
              row to see details.
            </p>
          </CardHeader>
          <CardContent>
            {totalItems === 0 ? (
              <div className="flex h-[200px] items-center justify-center">
                <EmptyWorkItemsTable />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8" />
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead className="w-24">State</TableHead>
                    <TableHead className="w-40">Type</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden lg:table-cell">Iteration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groups.map((group) => {
                    const isCollapsed = collapsedParents.has(group.parent.id)

                    return (
                      <ParentGroupRows
                        key={group.parent.id}
                        group={group}
                        isCollapsed={isCollapsed}
                        onToggle={() => toggleParent(group.parent.id)}
                        onRowClick={handleRowClick}
                      />
                    )
                  })}

                  {orphans.length > 0 && (
                    <>
                      {groups.length > 0 && (
                        <TableRow className="hover:bg-transparent">
                          <TableCell
                            colSpan={6}
                            className="py-3 text-[10px] uppercase tracking-[0.24em] text-muted-foreground"
                          >
                            Other items (no parent in this view)
                          </TableCell>
                        </TableRow>
                      )}
                      {orphans.map((item) => (
                        <WorkItemRow
                          key={item.id}
                          item={item}
                          onClick={() => handleRowClick(item)}
                        />
                      ))}
                    </>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        </RevealItem>
      </Reveal>

      <WorkItemDialog
        workItem={selectedItem}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </div>
  )
}

interface ParentGroupRowsProps {
  group: ParentGroup
  isCollapsed: boolean
  onToggle: () => void
  onRowClick: (item: WorkItem) => void
}

function ParentGroupRows({
  group,
  isCollapsed,
  onToggle,
  onRowClick,
}: ParentGroupRowsProps) {
  const { parent, children } = group
  const bucket = normalizeWorkItemState(parent.state)
  const color = WORK_ITEM_BUCKET_COLORS[bucket]
  const hasChildren = children.length > 0
  const Chevron = isCollapsed ? ChevronRight : ChevronDown

  return (
    <>
      <TableRow className="border-b-0 bg-muted/30 hover:bg-muted/40">
        <TableCell className="py-2">
          {hasChildren ? (
            <button
              type="button"
              onClick={onToggle}
              aria-label={isCollapsed ? "Expand children" : "Collapse children"}
              aria-expanded={!isCollapsed}
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Chevron className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </TableCell>
        <TableCell
          className="cursor-pointer py-2 font-mono text-xs text-muted-foreground"
          onClick={() => onRowClick(parent)}
        >
          {parent.id}
        </TableCell>
        <TableCell className="cursor-pointer py-2" onClick={() => onRowClick(parent)}>
          <Badge
            variant="outline"
            className="font-mono text-[10px]"
            style={{ borderColor: color, color }}
          >
            {WORK_ITEM_BUCKET_LABELS[bucket]}
          </Badge>
        </TableCell>
        <TableCell className="cursor-pointer py-2" onClick={() => onRowClick(parent)}>
          <Badge className="max-w-[11rem] truncate text-[10px]" variant="default">
            {parent.type}
          </Badge>
        </TableCell>
        <TableCell
          className="cursor-pointer py-2 whitespace-normal"
          onClick={() => onRowClick(parent)}
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold">{parent.title}</span>
            {hasChildren && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                {children.length} child {children.length === 1 ? "task" : "tasks"}
              </span>
            )}
          </div>
        </TableCell>
        <TableCell
          className="hidden cursor-pointer py-2 lg:table-cell"
          onClick={() => onRowClick(parent)}
        >
          <span className="text-xs text-muted-foreground">
            {parent.iterationPath.split("\\").at(-1)}
          </span>
        </TableCell>
      </TableRow>

      {!isCollapsed &&
        children.map((child, index) => (
          <WorkItemRow
            key={child.id}
            item={child}
            isChild
            isLastChild={index === children.length - 1}
            onClick={() => onRowClick(child)}
          />
        ))}
    </>
  )
}

interface WorkItemRowProps {
  item: WorkItem
  isChild?: boolean
  isLastChild?: boolean
  onClick: () => void
}

function WorkItemRow({
  item,
  isChild = false,
  isLastChild = false,
  onClick,
}: WorkItemRowProps) {
  const bucket = normalizeWorkItemState(item.state)
  const color = WORK_ITEM_BUCKET_COLORS[bucket]

  return (
    <TableRow
      className={cn(
        "cursor-pointer transition-colors hover:bg-muted/50",
        isChild && !isLastChild && "border-b-0"
      )}
      onClick={onClick}
    >
      <TableCell className="py-2">
        {isChild ? (
          <div className="ml-3 flex h-full items-center">
            <span
              aria-hidden
              className="text-muted-foreground/50 select-none"
            >
              └
            </span>
          </div>
        ) : null}
      </TableCell>
      <TableCell className="py-2 font-mono text-xs text-muted-foreground">
        {item.id}
      </TableCell>
      <TableCell className="py-2">
        <Badge
          variant="outline"
          className="font-mono text-[10px]"
          style={{ borderColor: color, color }}
        >
          {WORK_ITEM_BUCKET_LABELS[bucket]}
        </Badge>
      </TableCell>
      <TableCell className="py-2">
        <Badge variant="secondary" className="max-w-[11rem] truncate text-[10px]">
          {item.type}
        </Badge>
      </TableCell>
      <TableCell className="py-2 whitespace-normal">
        <span className="font-medium">{item.title}</span>
        {item.description && (
          <span className="mt-1 block text-[11px] text-muted-foreground line-clamp-1">
            {item.description}
          </span>
        )}
      </TableCell>
      <TableCell className="hidden py-2 lg:table-cell">
        <span className="text-xs text-muted-foreground">
          {item.iterationPath.split("\\").at(-1)}
        </span>
      </TableCell>
    </TableRow>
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
