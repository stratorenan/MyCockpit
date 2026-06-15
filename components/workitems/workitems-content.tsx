"use client"

import { useMemo, useState } from "react"

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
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
import { MagnifyingGlass, X } from "@phosphor-icons/react"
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
  type WorkItemBucket,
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
  const [activeBucket, setActiveBucket] = useState<WorkItemBucket | null>(null)
  const [query, setQuery] = useState("")

  const allItems = ado.status === "ok" ? ado.data.workItems : []

  const distribution = useMemo(
    () => getWorkItemDistribution(allItems),
    [allItems],
  )
  const total = allItems.length
  const maxCount = Math.max(...distribution.map((d) => d.count), 1)

  const sorted = useMemo(
    () =>
      [...allItems].sort((a, b) => {
        const aState = normalizeWorkItemState(a.state)
        const bState = normalizeWorkItemState(b.state)
        return stateWeight[aState] - stateWeight[bState]
      }),
    [allItems],
  )

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = useMemo(
    () =>
      sorted.filter((item) => {
        if (activeBucket && normalizeWorkItemState(item.state) !== activeBucket) {
          return false
        }
        if (normalizedQuery) {
          const haystack =
            `${item.id} ${item.title} ${item.description ?? ""} ${item.type}`.toLowerCase()
          if (!haystack.includes(normalizedQuery)) return false
        }
        return true
      }),
    [sorted, activeBucket, normalizedQuery],
  )

  // In-flight = work you're actively carrying; queued = not yet started.
  const countOf = (bucket: WorkItemBucket) =>
    distribution.find((d) => d.bucket === bucket)?.count ?? 0
  const inFlight = countOf("active") + countOf("review")
  const queued = countOf("new") + countOf("todo")

  const isFiltering = activeBucket !== null || normalizedQuery.length > 0

  function handleRowClick(item: WorkItem) {
    setSelectedItem(item)
    setDrawerOpen(true)
  }

  function toggleBucket(bucket: WorkItemBucket) {
    setActiveBucket((current) => (current === bucket ? null : bucket))
  }

  function clearFilters() {
    setActiveBucket(null)
    setQuery("")
  }

  if (ado.status === "error") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <PageHeader fetchedAt={fetchedAt} total={0} inFlight={0} queued={0} />
        <Card className="border-border/70 bg-card/80">
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">{ado.message}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <PageHeader
        fetchedAt={fetchedAt}
        total={total}
        inFlight={inFlight}
        queued={queued}
      />

      <div className="space-y-6">
        {/* State distribution — click a card to filter the table */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
              Filter by state
            </p>
            {activeBucket && (
              <button
                type="button"
                onClick={() => setActiveBucket(null)}
                className="flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3" weight="bold" />
                Clear
              </button>
            )}
          </div>
          <Reveal
            as="div"
            className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6"
          >
            {distribution.map((bucket) => {
              const isActive = activeBucket === bucket.bucket
              const isEmpty = bucket.count === 0
              const share = Math.round((bucket.count / maxCount) * 100)

              return (
                <RevealItem as="div" key={bucket.bucket}>
                  <button
                    type="button"
                    disabled={isEmpty}
                    aria-pressed={isActive}
                    onClick={() => toggleBucket(bucket.bucket)}
                    className={cn(
                      "group relative flex w-full flex-col gap-3 overflow-hidden rounded-xl border bg-card/80 p-4 text-left transition-all duration-200",
                      isEmpty
                        ? "cursor-not-allowed border-border/50 opacity-45"
                        : "cursor-pointer border-border/70 hover:-translate-y-0.5 hover:shadow-md",
                      isActive && "shadow-md",
                    )}
                    style={
                      isActive
                        ? {
                            borderColor: bucket.fill,
                            backgroundColor: `color-mix(in oklab, ${bucket.fill} 9%, transparent)`,
                            boxShadow: `0 0 0 1px ${bucket.fill}`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: bucket.fill }}
                      />
                      <span className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">
                        {bucket.label}
                      </span>
                    </div>
                    <p
                      className="font-mono text-3xl font-bold leading-none tabular-nums"
                      style={{ color: isEmpty ? undefined : bucket.fill }}
                    >
                      {bucket.count}
                    </p>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${isEmpty ? 0 : Math.max(share, 6)}%`,
                          backgroundColor: bucket.fill,
                        }}
                      />
                    </div>
                  </button>
                </RevealItem>
              )
            })}
          </Reveal>
        </section>

        {/* Work items table */}
        <Reveal>
          <RevealItem>
            <Card className="border-border/70 bg-card/80">
              <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
                    Azure DevOps
                  </CardDescription>
                  <CardTitle className="mt-1">
                    {activeBucket
                      ? `${WORK_ITEM_BUCKET_LABELS[activeBucket]} work items`
                      : "All work items"}
                  </CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {isFiltering ? (
                      <>
                        Showing{" "}
                        <span className="font-mono font-semibold text-foreground tabular-nums">
                          {filtered.length}
                        </span>{" "}
                        of {total} · click a row to see details
                      </>
                    ) : (
                      <>{total} items assigned to you · click a row to see details</>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search work items…"
                      className="h-9 w-full pl-8 sm:w-60"
                    />
                  </div>
                  {isFiltering && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="flex h-9 shrink-0 items-center gap-1 rounded-md border border-border/70 px-2.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-3" weight="bold" />
                      Clear
                    </button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {total === 0 ? (
                  <div className="flex h-[200px] items-center justify-center">
                    <EmptyWorkItemsTable />
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="flex h-[200px] flex-col items-center justify-center gap-3 text-center">
                    <p className="text-sm text-muted-foreground">
                      No work items match your filters.
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="flex items-center gap-1 rounded-md border border-border/70 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-3" weight="bold" />
                      Clear filters
                    </button>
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
                      {filtered.map((item) => {
                        const bucket = normalizeWorkItemState(item.state)
                        const color = WORK_ITEM_BUCKET_COLORS[bucket]

                        return (
                          <TableRow
                            key={item.id}
                            className="group cursor-pointer transition-colors hover:bg-muted/50"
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
          </RevealItem>
        </Reveal>
      </div>

      <WorkItemDialog
        workItem={selectedItem}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </div>
  )
}

function PageHeader({
  fetchedAt,
  total,
  inFlight,
  queued,
}: {
  fetchedAt: string | null
  total: number
  inFlight: number
  queued: number
}) {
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
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <span>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {total}
              </span>{" "}
              assigned
            </span>
            {total > 0 && (
              <>
                <span aria-hidden className="text-border">·</span>
                <span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">
                    {inFlight}
                  </span>{" "}
                  in flight
                </span>
                <span aria-hidden className="text-border">·</span>
                <span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">
                    {queued}
                  </span>{" "}
                  queued
                </span>
              </>
            )}
            {formattedTime && (
              <>
                <span aria-hidden className="text-border">·</span>
                <span className="text-[11px] uppercase tracking-[0.14em]">
                  Synced {formattedTime}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <Separator className="mt-4" />
    </header>
  )
}
