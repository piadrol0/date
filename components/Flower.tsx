"use client"

import { useId } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

/* From the outside in: how many petals, their size, and base and tip colours. */
const layers = [
  { petals: 11, length: 140, width: 52, base: "#1f4fd0", tip: "#a6c8ff" },
  { petals: 11, length: 118, width: 46, base: "#1f7fd8", tip: "#a8e0fb" },
  { petals: 10, length: 95, width: 40, base: "#12a5ae", tip: "#a5f0e6" },
  { petals: 9, length: 72, width: 33, base: "#f0703a", tip: "#ffd0a8" },
  { petals: 7, length: 50, width: 26, base: "#fb8a4a", tip: "#ffdfb4" },
  { petals: 6, length: 30, width: 17, base: "#ffab5c", tip: "#fff0c8" },
]

const petalPath = (length: number, width: number) =>
  `M0 0C${-width} ${-length * 0.35} ${-width * 0.8} ${-length} 0 ${-length}S${width} ${-length * 0.35} 0 0Z`

interface FlowerProps {
  /** 0 is a closed bud, 1 is full bloom. */
  bloom?: number
  className?: string
}

export function Flower({ bloom = 1, className }: FlowerProps) {
  const id = useId()

  return (
    <svg viewBox="-150 -150 300 300" className={cn("overflow-visible", className)} aria-hidden>
      <defs>
        {layers.map(({ length, base, tip }, i) => (
          <radialGradient
            key={i}
            id={`${id}${i}`}
            gradientUnits="userSpaceOnUse"
            cx="0"
            cy="0"
            r={length}
          >
            <stop offset="0.25" stopColor={base} />
            <stop offset="1" stopColor={tip} />
          </radialGradient>
        ))}
      </defs>
      {layers.map(({ petals, length, width }, i) => {
        // The outer petals fold in the most, and twist open as they unfold.
        const closed = 0.34 + i * 0.11
        const folded = 1 - bloom
        return (
          <motion.g
            key={i}
            initial={false}
            animate={{
              scale: closed + (1 - closed) * bloom,
              rotate: i * 17 - folded * (70 - i * 8),
            }}
            transition={{ type: "spring", visualDuration: 0.9, bounce: 0.2, delay: (5 - i) * 0.04 }}
          >
            {/* Motion turns a group around the middle of its box; this keeps that at 0,0. */}
            <circle r={length * 1.05} fill="none" />
            {Array.from({ length: petals }, (_, petal) => (
              <path
                key={petal}
                d={petalPath(length, width)}
                transform={`rotate(${(petal * 360) / petals})`}
                fill={`url(#${id}${i})`}
                stroke="#fff"
                strokeOpacity="0.4"
                strokeWidth="1"
              />
            ))}
          </motion.g>
        )
      })}
      <circle r="7" fill="#ffe9b8" />
    </svg>
  )
}
