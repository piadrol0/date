"use client"

import { useState, type ComponentType } from "react"
import {
  Cat,
  Clapperboard,
  Coffee,
  Gift,
  Palette,
  Trees,
  UtensilsCrossed,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { activityLabels, getPlace } from "./plan"
import { Option, Ticket, type TicketDetails } from "./ticket"

interface ActivityStepProps {
  guestName: string | null
  details: TicketDetails
  onSelect: (activity: string) => void
  onBack: () => void
}

function EightBall({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className={className}
      aria-hidden
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="10.200" r="1.700" />
      <circle cx="12" cy="14" r="2.100" />
    </svg>
  )
}

const activities: { value: string; Icon: ComponentType<{ className?: string }> }[] = [
  { value: "restaurant", Icon: UtensilsCrossed },
  { value: "cafe", Icon: Coffee },
  { value: "park", Icon: Trees },
  { value: "museum", Icon: Palette },
  { value: "cat", Icon: Cat },
  { value: "movie", Icon: Clapperboard },
  { value: "bowling", Icon: EightBall },
]

const SURPRISE = "surprise"
const surprisePool = ["cafe", "restaurant", "park", "movie", "bowling", "museum"]

export function ActivityStep({ guestName, details, onSelect, onBack }: ActivityStepProps) {
  const [selected, setSelected] = useState(details.activity)

  const handleConfirm = () => {
    if (!selected) return
    onSelect(
      selected === SURPRISE
        ? surprisePool[Math.floor(Math.random() * surprisePool.length)]
        : selected
    )
  }

  const options = [
    ...activities.map(({ value, Icon }) => ({
      value,
      Icon,
      label: activityLabels[value],
      note: getPlace(value, details.time),
    })),
    { value: SURPRISE, Icon: Gift, label: "سورپرایزم کن", note: "انتخابش با من" },
  ]

  return (
    <Ticket
      title="چیکار کنیم؟"
      description="جاهایی که نوشتم پیشنهاد منه برای ساعتی که انتخاب کردی."
      guestName={guestName}
      details={{ ...details, activity: selected === SURPRISE ? "سورپرایز" : selected }}
      current="activity"
      onBack={onBack}
    >
      <fieldset>
        <legend className="sr-only">برنامه‌ی قرار</legend>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {options.map(({ value, Icon, label, note }) => (
            <Option
              key={value}
              name="activity"
              value={value}
              checked={selected === value}
              onSelect={() => setSelected(value)}
              className="min-h-16 items-center gap-3 sm:px-4"
            >
              <Icon className="size-6 shrink-0" />
              <span className="min-w-0">
                <span className="block leading-6 font-semibold">{label}</span>
                {note && <span className="block text-sm leading-5 opacity-80">{note}</span>}
              </span>
            </Option>
          ))}
        </div>
      </fieldset>

      <Button size="lg" className="mt-7 w-full" disabled={!selected} onClick={handleConfirm}>
        تأیید برنامه
      </Button>
    </Ticket>
  )
}
