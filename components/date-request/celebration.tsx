import { Heart } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

const colors = ["#c81e6e", "#ff6fae", "#a78bfa", "#f5a623"]

const pieces = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2
  const reach = 110 + (i % 3) * 40
  return {
    x: Math.cos(angle) * reach,
    y: Math.sin(angle) * reach * 0.8,
    rotate: (i % 2 ? 1 : -1) * (90 + i * 12),
    color: colors[i % colors.length],
    isHeart: i % 2 === 0,
  }
})

/** One small burst of hearts and paper. It plays once and leaves nothing moving. */
export function Celebration() {
  if (useReducedMotion()) return null

  return (
    <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 z-10">
      {pieces.map(({ x, y, rotate, color, isHeart }, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{ color }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x, y: [0, y, y + 50], rotate, scale: [0, 1, 0.8], opacity: [1, 1, 0] }}
          transition={{ duration: 1.7, ease: "easeOut" }}
        >
          {isHeart ? (
            <Heart className="size-4 fill-current" />
          ) : (
            <span className="block h-3 w-1.5 rounded-xs bg-current" />
          )}
        </motion.span>
      ))}
    </div>
  )
}
