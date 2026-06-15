import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr"

interface DashboardHeaderProps {
  fetchedAt: string | null
  onRefresh?: () => void
  isRefreshing?: boolean
  themeToggle?: React.ReactNode
}

export function DashboardHeader({
  fetchedAt,
  onRefresh,
  isRefreshing,
  themeToggle,
}: DashboardHeaderProps) {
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            {formattedTime && (
              <p className="text-sm text-muted-foreground">
                Last updated: {formattedTime}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button
              variant="outline"
              size="icon"
              onClick={onRefresh}
              disabled={isRefreshing}
              aria-label="Refresh dashboard"
            >
              <ArrowsClockwise
                className={isRefreshing ? "animate-spin" : ""}
                size={18}
              />
            </Button>
          )}
          {themeToggle}
        </div>
      </div>
      <Separator className="mt-4" />
    </header>
  )
}
