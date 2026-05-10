"use client"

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
import type { AdoData } from "@/types/ado"
import type { DataResult } from "@/types/dashboard"

import {
  WORK_ITEM_BUCKET_COLORS,
  WORK_ITEM_BUCKET_LABELS,
  normalizeWorkItemState,
} from "./dashboard-utils"
import { EmptyWorkItemsTable } from "./empty-states"

interface WorkItemsTableProps {
  ado: DataResult<AdoData>
}

const stateWeight: Record<string, number> = {
  active: 0,
  review: 1,
  todo: 2,
  new: 3,
  resolved: 4,
  closed: 5,
}

export function WorkItemsTable({ ado }: WorkItemsTableProps) {
  if (ado.status === "error") {
    return (
      <Card className="border-border/70 bg-card/80">
        <CardHeader>
          <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
            Work items table
          </CardDescription>
          <CardTitle>ADO work items unavailable</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">{ado.message}</p>
        </CardContent>
      </Card>
    )
  }

  const rows = [...ado.data.workItems]
    .sort((left, right) => {
      const leftState = normalizeWorkItemState(left.state)
      const rightState = normalizeWorkItemState(right.state)

      return stateWeight[leftState] - stateWeight[rightState]
    })
    .slice(0, 8)

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader>
        <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
          Work items table
        </CardDescription>
        <CardTitle className="mt-1">Current backlog slice</CardTitle>
        <p className="text-xs text-muted-foreground">
          Compact view of the most active backlog items in the latest ADO snapshot.
        </p>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>State</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Title</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                  <EmptyWorkItemsTable />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((item) => {
                const bucket = normalizeWorkItemState(item.state)
                const color = WORK_ITEM_BUCKET_COLORS[bucket]

                return (
                  <TableRow key={item.id}>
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
                      <Badge variant="secondary" className="max-w-[11rem] truncate text-[10px]">
                        {item.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      <a
                        href={item.webUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block transition-colors hover:text-primary"
                      >
                        <span className="font-medium">{item.title}</span>
                        <span className="mt-1 block text-[11px] text-muted-foreground">
                          {item.iterationPath.split("\\").at(-1)}
                        </span>
                      </a>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
