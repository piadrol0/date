"use client"

import type { ReactNode } from "react"
import { Cat, Clapperboard, Coffee, Gift, Palette, TreePine, Utensils } from "lucide-react"
import GlassIcons from "@/components/react-bits/GlassIcons"
import { useIsMobile } from "@/hooks/use-mobile"
import { activityLabels } from "./plan"
import { Question } from "./question"

interface ActivityStepProps {
  activity: string | null
  onSelect: (activity: string) => void
}

const SURPRISE = "surprise"
const surprisePool = ["cafe", "restaurant", "park", "movie", "bowling", "museum"]

const EightBall = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="9.700" r="2.200" />
    <circle cx="12" cy="14.600" r="2.700" />
  </svg>
)

const options: { value: string; icon: ReactNode; from: string; to: string }[] = [
  { value: "restaurant", icon: <Utensils />, from: "#ffd27a", to: "#ff9a3d" },
  { value: "cafe", icon: <Coffee />, from: "#ffb27a", to: "#ff6f3d" },
  { value: "park", icon: <TreePine />, from: "#7fe8c4", to: "#12b48c" },
  { value: "museum", icon: <Palette />, from: "#7be3ea", to: "#129fb8" },
  { value: "cat", icon: <Cat />, from: "#ffa08f", to: "#ee4f52" },
  { value: "movie", icon: <Clapperboard />, from: "#8cc0ff", to: "#2a78f0" },
  { value: "bowling", icon: <EightBall />, from: "#a3b0ff", to: "#4a5cf0" },
  { value: SURPRISE, icon: <Gift />, from: "#ffe08a", to: "#f5ae2a" },
]

export function ActivityStep({ activity, onSelect }: ActivityStepProps) {
  const isMobile = useIsMobile()

  return (
    <Question title="چیکار کنیم؟" description="یکی رو بزن، جاش رو خودم پیدا می‌کنم.">
      <GlassIcons
        size={isMobile ? 60 : 84}
        gap={isMobile ? 20 : 30}
        columns={4}
        labels="always"
        iconColor="#ffffff"
        className="pt-2 pb-8"
        items={options.map(({ value, icon, from, to }) => {
          const label = activityLabels[value] ?? "سورپرایز"
          return {
            id: value,
            icon,
            label: value === activity ? `✓ ${label}` : label,
            color: `linear-gradient(135deg, ${from}, ${to})`,
            onClick: () =>
              onSelect(
                value === SURPRISE
                  ? surprisePool[Math.floor(Math.random() * surprisePool.length)]
                  : value
              ),
          }
        })}
      />
    </Question>
  )
}
