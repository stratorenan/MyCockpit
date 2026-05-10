"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sun, Moon, Monitor } from "@phosphor-icons/react"

const chartPalettes = [
  {
    id: "amber",
    label: "Amber",
    colors: {
      "--chart-1": "oklch(0.905 0.182 98.111)",
      "--chart-2": "oklch(0.795 0.184 86.047)",
      "--chart-3": "oklch(0.681 0.162 75.834)",
      "--chart-4": "oklch(0.554 0.135 66.442)",
      "--chart-5": "oklch(0.476 0.114 61.907)",
    },
    preview: ["#e8b931", "#c49a1e", "#a07b18", "#7d5e13", "#665010"],
  },
  {
    id: "blue",
    label: "Blue",
    colors: {
      "--chart-1": "oklch(0.7 0.15 250)",
      "--chart-2": "oklch(0.6 0.18 260)",
      "--chart-3": "oklch(0.5 0.2 270)",
      "--chart-4": "oklch(0.75 0.1 230)",
      "--chart-5": "oklch(0.45 0.15 280)",
    },
    preview: ["#5b9bd5", "#3a7cc8", "#2d5fa0", "#8fb4d8", "#3c4f8a"],
  },
  {
    id: "emerald",
    label: "Emerald",
    colors: {
      "--chart-1": "oklch(0.72 0.17 160)",
      "--chart-2": "oklch(0.62 0.19 150)",
      "--chart-3": "oklch(0.52 0.15 140)",
      "--chart-4": "oklch(0.78 0.12 170)",
      "--chart-5": "oklch(0.42 0.12 135)",
    },
    preview: ["#34d399", "#10b981", "#059669", "#6ee7b7", "#047857"],
  },
  {
    id: "rose",
    label: "Rose",
    colors: {
      "--chart-1": "oklch(0.7 0.18 10)",
      "--chart-2": "oklch(0.6 0.22 0)",
      "--chart-3": "oklch(0.5 0.2 350)",
      "--chart-4": "oklch(0.75 0.12 20)",
      "--chart-5": "oklch(0.45 0.18 340)",
    },
    preview: ["#f87171", "#ef4444", "#dc2626", "#fca5a5", "#b91c1c"],
  },
  {
    id: "violet",
    label: "Violet",
    colors: {
      "--chart-1": "oklch(0.7 0.17 290)",
      "--chart-2": "oklch(0.6 0.2 300)",
      "--chart-3": "oklch(0.5 0.22 310)",
      "--chart-4": "oklch(0.75 0.12 280)",
      "--chart-5": "oklch(0.45 0.18 320)",
    },
    preview: ["#a78bfa", "#8b5cf6", "#7c3aed", "#c4b5fd", "#6d28d9"],
  },
  {
    id: "rainbow",
    label: "Rainbow",
    colors: {
      "--chart-1": "oklch(0.7 0.18 25)",
      "--chart-2": "oklch(0.72 0.17 160)",
      "--chart-3": "oklch(0.65 0.18 250)",
      "--chart-4": "oklch(0.8 0.16 90)",
      "--chart-5": "oklch(0.6 0.2 300)",
    },
    preview: ["#f87171", "#34d399", "#5b9bd5", "#e8b931", "#8b5cf6"],
  },
] as const

const STORAGE_KEY = "dashboard-chart-palette"

function applyPalette(id: string) {
  const palette = chartPalettes.find((p) => p.id === id)
  if (!palette) return

  const root = document.documentElement
  for (const [key, value] of Object.entries(palette.colors)) {
    root.style.setProperty(key, value)
  }
}

export function ThemeSelector() {
  const { theme, setTheme } = useTheme()
  const [activePalette, setActivePalette] = useState("amber")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setActivePalette(saved)
      applyPalette(saved)
    }
  }, [])

  function selectPalette(id: string) {
    setActivePalette(id)
    localStorage.setItem(STORAGE_KEY, id)
    applyPalette(id)
    window.dispatchEvent(new CustomEvent("palette-change", { detail: id }))
  }

  if (!mounted) return null

  const themeIcon =
    theme === "dark" ? <Moon size={16} /> :
    theme === "light" ? <Sun size={16} /> :
    <Monitor size={16} />

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full justify-start gap-2">
          <div className="flex gap-0.5">
            {chartPalettes
              .find((p) => p.id === activePalette)
              ?.preview.slice(0, 3)
              .map((c, i) => (
                <span
                  key={i}
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: c }}
                />
              ))}
          </div>
          <span className="text-xs">Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="end" className="w-56">
        <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground">
          Mode
        </DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setTheme("light")} className="gap-2">
            <Sun size={14} />
            <span>Light</span>
            {theme === "light" && <span className="ml-auto text-xs">✓</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("dark")} className="gap-2">
            <Moon size={14} />
            <span>Dark</span>
            {theme === "dark" && <span className="ml-auto text-xs">✓</span>}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("system")} className="gap-2">
            <Monitor size={14} />
            <span>System</span>
            {theme === "system" && <span className="ml-auto text-xs">✓</span>}
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground">
          Chart Colors
        </DropdownMenuLabel>
        <DropdownMenuGroup>
          {chartPalettes.map((palette) => (
            <DropdownMenuItem
              key={palette.id}
              onClick={() => selectPalette(palette.id)}
              className="gap-2"
            >
              <div className="flex gap-0.5">
                {palette.preview.map((c, i) => (
                  <span
                    key={i}
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <span>{palette.label}</span>
              {activePalette === palette.id && <span className="ml-auto text-xs">✓</span>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
