"use client"

import SplitText from "@/components/SplitText"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface AnimatedWordsProps {
  text: string
  dir?: "rtl" | "ltr"
  className?: string
}

/**
 * React Bits SplitText set up for this app. Persian is only split into words:
 * splitting it into characters would break the joined letters.
 */
export function AnimatedWords({ text, dir = "rtl", className = "" }: AnimatedWordsProps) {
  const reduced = useReducedMotion()

  if (reduced) return <span dir={dir} className={className}>{text}</span>

  return (
    <SplitText
      key={text}
      text={text}
      direction={dir}
      tag="span"
      splitType={dir === "ltr" ? "words, chars" : "words"}
      delay={dir === "ltr" ? 25 : 80}
      duration={0.7}
      from={{ opacity: 0, y: 40, rotate: dir === "ltr" ? 8 : 0 }}
      to={{ opacity: 1, y: 0, rotate: 0 }}
      ease="back.out(1.7)"
      threshold={0}
      rootMargin="0px"
      textAlign="start"
      className={className}
    />
  )
}
