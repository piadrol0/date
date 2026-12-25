"use client"

import { useState } from "react"
import { MoonStar, Sun, Sunset } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChoiceGrid } from "./choice-grid"
import { tehranNow, toPersianDigits } from "./plan"
import { Question } from "./question"

interface TimeStepProps {
  date: Date | null
  time: string | null
  onSelect: (time: string) => void
  onBack: () => void
}

const slots = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "21:00", "22:00"]

/** The sky at that hour: sun, sunset or moon. */
const SkyIcon = ({ hour }: { hour: number }) => {
  const Icon = hour < 16 ? Sun : hour < 20 ? Sunset : MoonStar
  return <Icon aria-hidden className="size-5 opacity-70" />
}

const getSuggestedTime = (hour: number) => {
  if (hour < 12) return "14:00"
  if (hour < 16) return "18:00"
  return "16:00"
}

export function TimeStep({ date, time, onSelect, onBack }: TimeStepProps) {
  const [now] = useState(tehranNow)

  // Hours that have already gone by can't be picked for today.
  const [available] = useState(() => {
    const isToday = date?.toDateString() === now.toDateString()
    return slots.filter((slot) => !isToday || parseInt(slot) > now.getHours())
  })

  const preferred = getSuggestedTime(now.getHours())
  const suggestedTime = available.includes(preferred) ? preferred : available[0]
  const [picked, setPicked] = useState(time && available.includes(time) ? time : suggestedTime)

  if (!suggestedTime) {
    return (
      <Question title="برای امروز دیر شده" description="یه روز دیگه رو انتخاب کن.">
        <Button size="lg" onClick={onBack}>
          انتخاب یه روز دیگه
        </Button>
      </Question>
    )
  }

  return (
    <Question
      title="چه ساعتی بیام دنبالت؟"
      description={`پیشنهاد من ساعت ${toPersianDigits(suggestedTime)} است.`}
    >
      <ChoiceGrid
        label="ساعت قرار"
        value={picked}
        onChange={setPicked}
        options={available.map((slot) => ({
          value: slot,
          label: (
            <span className="flex flex-col items-center gap-1.5 py-3 text-lg leading-none font-bold">
              <SkyIcon hour={parseInt(slot)} />
              {toPersianDigits(slot)}
            </span>
          ),
        }))}
      />
      <Button size="lg" className="mt-8 w-full" onClick={() => onSelect(picked)}>
        ساعت {toPersianDigits(picked)} خوبه
      </Button>
    </Question>
  )
}
