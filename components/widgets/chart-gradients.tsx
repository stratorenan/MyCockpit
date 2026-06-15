import type { ReactElement } from "react"

/** Turn a color token (e.g. "var(--chart-1)") into a valid SVG id fragment. */
function idFragment(color: string) {
  return color.replace(/[^a-zA-Z0-9]/g, "")
}

/** Reference a gradient created by <ChartGradientDefs> for a given color. */
export function gradientFill(prefix: string, color: string) {
  return `url(#${prefix}-${idFragment(color)})`
}

interface ChartGradientDefsProps {
  /** Unique-per-chart prefix so ids never collide across charts. */
  prefix: string
  /** The solid color tokens to build gradients for (duplicates are ignored). */
  colors: string[]
  /** Gradient axis: "vertical" = top→bottom, "horizontal" = left→right. */
  direction?: "vertical" | "horizontal"
  /** Opacity at the bright end. */
  startOpacity?: number
  /** Opacity at the faded end. */
  endOpacity?: number
}

/**
 * Renders an SVG <defs> block with a smooth linear gradient per color, giving
 * recharts bars/arcs dimensional depth instead of a flat solid fill. Drop it in
 * as a direct child of a recharts chart and reference it via gradientFill().
 */
export function ChartGradientDefs({
  prefix,
  colors,
  direction = "vertical",
  startOpacity = 0.98,
  endOpacity = 0.5,
}: ChartGradientDefsProps): ReactElement {
  const unique = Array.from(new Set(colors))
  const x2 = direction === "horizontal" ? "1" : "0"
  const y2 = direction === "horizontal" ? "0" : "1"

  return (
    <defs>
      {unique.map((color) => (
        <linearGradient
          key={color}
          id={`${prefix}-${idFragment(color)}`}
          x1="0"
          y1="0"
          x2={x2}
          y2={y2}
        >
          <stop offset="0%" stopColor={color} stopOpacity={startOpacity} />
          <stop offset="100%" stopColor={color} stopOpacity={endOpacity} />
        </linearGradient>
      ))}
    </defs>
  )
}
