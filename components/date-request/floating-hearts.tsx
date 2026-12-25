"use client"

import { useEffect, useId, useState } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

export const HEART_PATH =
  "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"

const pink = ["#ff9fcb", "#e0408f"]
const lilac = ["#d9c8ff", "#8f6bf0"]
const blush = ["#ffffff", "#ffc4e2"]

/* Measured from the middle of the screen, so they keep close to the invitation. */
const hearts = [
  { colors: pink, size: "size-16 lg:size-24", tilt: -14, place: "left-[calc(50%-10rem)] top-[calc(50%-22rem)] lg:left-[calc(50%-26rem)] lg:top-[calc(50%-14rem)]" },
  { colors: blush, size: "size-9 lg:size-12", tilt: 10, place: "left-[calc(50%-1.5rem)] top-[calc(50%-20.5rem)] lg:left-[calc(50%-31rem)] lg:top-[calc(50%-3rem)]" },
  { colors: lilac, size: "size-14 lg:size-20", tilt: 14, place: "left-[calc(50%+6rem)] top-[calc(50%-21.5rem)] lg:left-[calc(50%+20rem)] lg:top-[calc(50%-15rem)]" },
  { colors: lilac, size: "size-12 lg:size-16", tilt: -10, place: "left-[calc(50%-9rem)] top-[calc(50%+17rem)] lg:left-[calc(50%-24rem)] lg:top-[calc(50%+6rem)]" },
  { colors: blush, size: "size-8 lg:size-14", tilt: 8, place: "left-[calc(50%-1rem)] top-[calc(50%+20rem)] lg:left-[calc(50%+28rem)] lg:top-[calc(50%-4rem)]" },
  { colors: pink, size: "size-16 lg:size-28", tilt: 12, place: "left-[calc(50%+5.5rem)] top-[calc(50%+17.5rem)] lg:left-[calc(50%+19rem)] lg:top-[calc(50%+4rem)]" },
]

const sparks = Array.from({ length: 7 }, (_, i) => {
  const angle = (i / 7) * Math.PI * 2 - Math.PI / 2
  return { x: Math.cos(angle) * 48, y: Math.sin(angle) * 48 }
})

type HeartProps = (typeof hearts)[number] & { index: number }

/** Tap it and it pops into little hearts, then grows back. */
function FloatingHeart({ colors, size, tilt, place, index }: HeartProps) {
  const id = useId()
  const [popped, setPopped] = useState(false)

  useEffect(() => {
    if (!popped) return
    const timer = setTimeout(() => setPopped(false), 1100)
    return () => clearTimeout(timer)
  }, [popped])

  return (
    <div className={cn("absolute", place, size)}>
      <motion.button
        type="button"
        tabIndex={-1}
        onPointerDown={() => setPopped(true)}
        initial={{ scale: 0, rotate: 0 }}
        animate={popped ? { scale: [1, 1.25, 0], rotate: tilt } : { scale: 1, rotate: tilt }}
        whileHover={popped ? undefined : { scale: 1.12 }}
        transition={
          popped
            ? { duration: 0.3 }
            : { type: "spring", visualDuration: 0.6, bounce: 0.35, delay: 0.1 + index * 0.06 }
        }
        className="block size-full touch-manipulation"
      >
        <svg
          viewBox="0 0 24 24"
          style={{ animationDelay: `${index * -1.3}s` }}
          className="size-full overflow-visible motion-safe:animate-float"
        >
          <defs>
            <linearGradient id={id} x1="0.2" y1="0" x2="0.7" y2="1">
              <stop stopColor={colors[0]} />
              <stop offset="1" stopColor={colors[1]} />
            </linearGradient>
          </defs>
          <path d={HEART_PATH} fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4.6 8.6c0-1.9 1.2-3.1 2.9-3.2" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
        </svg>
      </motion.button>

      {popped &&
        sparks.map(({ x, y }, i) => (
          <motion.svg
            key={i}
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-1/2 -mt-2 -ml-2 size-4"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x, y, scale: [0, 1, 0.6], opacity: [1, 1, 0] }}
            transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
          >
            <path d={HEART_PATH} fill={i % 2 ? pink[1] : "#fff"} />
          </motion.svg>
        ))}
    </div>
  )
}

/** Hearts drifting around the invitation. Only for play, so screen readers skip them. */
export function FloatingHearts() {
  return (
    <motion.div
      aria-hidden
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="absolute inset-0 -z-1 overflow-hidden"
    >
      {hearts.map((heart, i) => (
        <FloatingHeart key={i} index={i} {...heart} />
      ))}
    </motion.div>
  )
}
