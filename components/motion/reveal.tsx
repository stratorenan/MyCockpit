"use client"

import type { ComponentProps, ElementType } from "react"

import { motion, useReducedMotion, type Variants } from "motion/react"

const EASE = [0.22, 1, 0.36, 1] as const

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: EASE },
  },
}

type RevealProps = ComponentProps<typeof motion.div> & {
  /** Amount of the element visible before triggering (0-1). */
  amount?: number
  /** Underlying element to render (e.g. "ul", "section"). Defaults to "div". */
  as?: ElementType
}

/**
 * Staggered reveal container. Animates its descendant <RevealItem> children
 * into view with a choreographed cascade. Honors reduced-motion.
 */
export function Reveal({ children, amount = 0.15, as = "div", ...props }: RevealProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    const Plain = as
    return <Plain {...(props as Record<string, unknown>)}>{children}</Plain>
  }

  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div

  return (
    <MotionTag
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      {...props}
    >
      {children}
    </MotionTag>
  )
}

type RevealItemProps = ComponentProps<typeof motion.div> & {
  /** Underlying element to render (e.g. "li"). Defaults to "div". */
  as?: ElementType
}

/** A single item participating in a <Reveal> cascade. */
export function RevealItem({ children, as = "div", ...props }: RevealItemProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    const Plain = as
    return <Plain {...(props as Record<string, unknown>)}>{children}</Plain>
  }

  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div

  return (
    <MotionTag variants={itemVariants} {...props}>
      {children}
    </MotionTag>
  )
}
