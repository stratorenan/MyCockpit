import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr"

export type FocusTone = "default" | "alert" | "good"

export interface FocusSignal {
  id: string
  label: string
  value: string
  tone: FocusTone
}

interface DashboardHeaderProps {
  greeting: string
  dateLabel: string
  fetchedAt: string | null
  focus?: FocusSignal[]
  onRefresh?: () => void
  isRefreshing?: boolean
  themeToggle?: React.ReactNode
}

const TONE_DOT: Record<FocusTone, string> = {
  default: "var(--primary)",
  alert: "var(--destructive)",
  good: "#16a34a",
}

export function DashboardHeader({
  greeting,
  dateLabel,
  fetchedAt,
  focus,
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
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{greeting}</h1>
            <p className="text-sm text-muted-foreground">
              {dateLabel}
              {formattedTime ? (
                <span className="text-muted-foreground/70">
                  {" · "}Synced {formattedTime}
                </span>
              ) : null}
            </p>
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
              className="group/refresh transition-transform active:scale-90"
            >
              <ArrowsClockwise
                className={
                  isRefreshing
                    ? "animate-spin"
                    : "transition-transform duration-500 ease-out group-hover/refresh:rotate-180"
                }
                size={18}
              />
            </Button>
          )}
          {themeToggle}
        </div>
      </div>

      {focus && focus.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-stretch gap-2">
          {focus.map((signal) => (
            <div
              key={signal.id}
              className="flex items-center gap-2.5 rounded-none border border-border/60 bg-card/70 px-3 py-1.5 transition-colors hover:border-border"
            >
              <span aria-hidden className="relative flex h-1.5 w-1.5">
                {signal.tone === "alert" ? (
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                    style={{ backgroundColor: TONE_DOT[signal.tone] }}
                  />
                ) : null}
                <span
                  className="relative inline-flex h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: TONE_DOT[signal.tone] }}
                />
              </span>
              <span className="font-mono text-sm font-semibold leading-none tabular-nums">
                {signal.value}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {signal.label}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <Separator className="mt-4" />
    </header>
  )
}
