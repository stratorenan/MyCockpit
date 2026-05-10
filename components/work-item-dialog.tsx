"use client"

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { WorkItem } from "@/types/ado"

interface WorkItemDialogProps {
  workItem: WorkItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WorkItemDialog({ workItem, open, onOpenChange }: WorkItemDialogProps) {
  if (!workItem) return null

  return (
    <Drawer direction="right" open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        className="fixed inset-y-0 right-0 left-auto flex h-full w-full max-w-xl flex-col rounded-none border-l"
      >
        <DrawerHeader className="shrink-0 px-6 pt-6 pb-4">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="outline" className="font-mono text-[10px]">
              {workItem.type}
            </Badge>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {workItem.state}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              #{workItem.id}
            </span>
          </div>
          <DrawerTitle className="text-lg leading-snug">
            {workItem.title}
          </DrawerTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Assigned to: {workItem.assignedTo}
            {workItem.iterationPath && (
              <> · {workItem.iterationPath.split("\\").pop()}</>
            )}
            {workItem.dueDate && <> · Due: {workItem.dueDate}</>}
          </p>
        </DrawerHeader>

        <Separator />

        <ScrollArea className="flex-1 min-h-0">
          <div className="px-6 py-4">
            {workItem.fullDescription ? (
              <div
                className="prose prose-sm dark:prose-invert max-w-none
                  [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5
                  [&_li]:my-1 [&_a]:text-primary [&_a]:underline
                  [&_p]:my-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:mt-4 [&_h2]:mb-2
                  [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1
                  [&_hr]:my-3 [&_b]:font-semibold [&_strong]:font-semibold
                  [&_input[type=checkbox]]:mr-2 [&_input[type=checkbox]]:accent-primary"
                dangerouslySetInnerHTML={{ __html: workItem.fullDescription }}
              />
            ) : workItem.description ? (
              <p className="text-sm text-muted-foreground">
                {workItem.description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No description available.
              </p>
            )}
          </div>
        </ScrollArea>

        <Separator />

        <DrawerFooter className="shrink-0 flex-row justify-end gap-2 px-6 py-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button asChild>
            <a href={workItem.webUrl} target="_blank" rel="noopener noreferrer">
              Open in ADO
            </a>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
