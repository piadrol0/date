"use client"

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react"
import { motion } from "motion/react"

const SETTLE_MS = 300

/** Fades a step in, and ignores clicks at first so a double tap doesn't answer twice. */
export function StepFrame({ children }: { children: ReactNode }) {
  const shownAt = useRef(0)
  useEffect(() => {
    shownAt.current = performance.now()
  }, [])

  const ignoreEarlyClicks = (e: MouseEvent) => {
    if (performance.now() - shownAt.current > SETTLE_MS) return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <motion.div
      onClickCapture={ignoreEarlyClicks}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      {children}
    </motion.div>
  )
}
