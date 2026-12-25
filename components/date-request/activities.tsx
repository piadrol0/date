import type { ReactNode } from "react"
import { Cat, Clapperboard, Coffee, Gift, Palette, TreePine, Utensils } from "lucide-react"
import { cn } from "@/lib/utils"

export const SURPRISE = "surprise"

const EightBall = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="9.700" r="2.200" />
    <circle cx="12" cy="14.600" r="2.700" />
  </svg>
)

/** Every activity's icon, with its own soft tint. */
export const activityIcons: Record<string, { icon: ReactNode; tint: string }> = {
  restaurant: { icon: <Utensils />, tint: "bg-[#ffe3d1] text-[#a8400c]" },
  cafe: { icon: <Coffee />, tint: "bg-[#f6e3cf] text-[#82460f]" },
  park: { icon: <TreePine />, tint: "bg-[#d0f1dd] text-[#0e6b3c]" },
  museum: { icon: <Palette />, tint: "bg-[#e6dcff] text-[#5b2fc0]" },
  cat: { icon: <Cat />, tint: "bg-[#ffd9ea] text-[#ad1a62]" },
  movie: { icon: <Clapperboard />, tint: "bg-[#d5e3fb] text-[#0f56c9]" },
  bowling: { icon: <EightBall />, tint: "bg-[#cfeef3] text-[#0b6070]" },
  [SURPRISE]: { icon: <Gift />, tint: "bg-[#fff0bf] text-[#7d5600]" },
}

export function ActivityIcon({ activity, className }: { activity: string; className?: string }) {
  const { icon, tint } = activityIcons[activity]
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg [&>svg]:size-[52%]", tint, className)}>
      {icon}
    </span>
  )
}
