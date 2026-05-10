"use client"

import { useEffect, useState, useCallback } from "react"

/**
 * Reads computed CSS variable values from the document root.
 * Re-reads on palette-change events and theme changes.
 */
export function useComputedColor(cssVar: string): string {
  const read = useCallback(() => {
    if (typeof window === "undefined") return ""
    return getComputedStyle(document.documentElement)
      .getPropertyValue(cssVar)
      .trim()
  }, [cssVar])

  const [color, setColor] = useState(read)

  useEffect(() => {
    setColor(read())

    const onPalette = () => {
      // Small delay to let CSS variables update
      requestAnimationFrame(() => setColor(read()))
    }
    const onTheme = () => {
      requestAnimationFrame(() => setColor(read()))
    }

    window.addEventListener("palette-change", onPalette)

    // Watch for class changes on <html> (theme toggle)
    const observer = new MutationObserver(onTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => {
      window.removeEventListener("palette-change", onPalette)
      observer.disconnect()
    }
  }, [read])

  return color
}

/**
 * Returns multiple computed CSS colors at once.
 */
export function useComputedColors(vars: string[]): string[] {
  const read = useCallback(() => {
    if (typeof window === "undefined") return vars.map(() => "")
    const style = getComputedStyle(document.documentElement)
    return vars.map((v) => style.getPropertyValue(v).trim())
  }, [vars])

  const [colors, setColors] = useState(read)

  useEffect(() => {
    setColors(read())

    const onUpdate = () => {
      requestAnimationFrame(() => setColors(read()))
    }

    window.addEventListener("palette-change", onUpdate)
    const observer = new MutationObserver(onUpdate)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => {
      window.removeEventListener("palette-change", onUpdate)
      observer.disconnect()
    }
  }, [read])

  return colors
}
