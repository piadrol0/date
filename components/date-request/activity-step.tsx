"use client"

import { cn } from "@/lib/utils"
import { ActivityIcon, activityIcons, SURPRISE } from "./activities"
import { activityLabels } from "./plan"
import { Question } from "./question"

interface ActivityStepProps {
  activity: string | null
  /** `isSurprise` when the guest left the choice to us. */
  onSelect: (activity: string, isSurprise: boolean) => void
}

const surprisePool = ["cafe", "restaurant", "park", "movie", "bowling", "museum"]

export function ActivityStep({ activity, onSelect }: ActivityStepProps) {
  return (
    <Question title="چیکار کنیم؟" description="یکی رو بزن، جاش رو خودم پیدا می‌کنم.">
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {Object.keys(activityIcons).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() =>
              onSelect(
                value === SURPRISE
                  ? surprisePool[Math.floor(Math.random() * surprisePool.length)]
                  : value,
                value === SURPRISE
              )
            }
            className={cn(
              "flex items-center gap-3 rounded-xl border bg-white p-3 text-start font-semibold outline-none transition-[border-color,box-shadow,scale] duration-200 hover:border-primary/50 hover:shadow-[0_10px_24px_-12px_rgb(120_20_70/0.35)] focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-[0.97]",
              value === activity && "border-primary"
            )}
          >
            <ActivityIcon activity={value} />
            {activityLabels[value] ?? "سورپرایز"}
          </button>
        ))}
      </div>
    </Question>
  )
}
