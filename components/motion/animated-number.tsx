"use client"

import { useEffect, useRef } from "react"

import { animate, useInView, useReducedMotion } from "motion/react"

interface AnimatedNumberProps {
  value: number
  /** Animation duration in seconds. */
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}

/**
 * Count-up number. Animates from 0 to `value` the first time it scrolls into
 * view, formatting with the user's locale. Falls back to the final value when
 * reduced-motion is requested.
 */
export function AnimatedNumber({
  value,
  duration = 1.1,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const reduce = useReducedMotion()

  const format = (n: number) =>
    `${prefix}${n.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reduce || !inView) {
      el.textContent = format(value)
      return
    }

    el.textContent = format(0)
    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        el.textContent = format(latest)
      },
    })

    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, reduce, duration, decimals, prefix, suffix])

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  )
}
