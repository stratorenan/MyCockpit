"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Sun, Moon } from "@phosphor-icons/react"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
      className="group/theme transition-transform active:scale-90"
    >
      {resolvedTheme === "dark" ? (
        <Sun
          size={18}
          className="transition-transform duration-500 ease-out group-hover/theme:rotate-90"
        />
      ) : (
        <Moon
          size={18}
          className="transition-transform duration-500 ease-out group-hover/theme:-rotate-12"
        />
      )}
    </Button>
  )
}
