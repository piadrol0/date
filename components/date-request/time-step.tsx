"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import OptionWheel from "@/components/react-bits/OptionWheel"
import { tehranNow, toPersianDigits } from "./plan"
import { Question } from "./question"

interface TimeStepProps {
  date: Date | null
  time: string | null
  onSelect: (time: string) => void
  onBack: () => void
}

const slots = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "21:00", "22:00"]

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
  const [labels] = useState(() => available.map(toPersianDigits))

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
      <div dir="ltr" className="display-fa relative mx-auto h-64 w-full max-w-72">
        <div className="absolute inset-x-0 top-1/2 h-16 -translate-y-1/2 rounded-full border border-white/20 bg-white/10" />
        <OptionWheel
          ariaLabel="ساعت قرار"
          items={labels}
          defaultSelected={available.indexOf(picked)}
          onChange={(index) => setPicked(available[index])}
          textColor="#d3e3f2"
          activeColor="#ffffff"
          fontSize={2.6}
          spacing={1.75}
          tilt={9}
          blur={1.2}
          fade={0.3}
          inset={92}
          className="rounded-3xl focus-visible:ring-3 focus-visible:ring-ring"
        />
      </div>
      <Button size="lg" className="mt-8 w-full" onClick={() => onSelect(picked)}>
        ساعت {toPersianDigits(picked)} خوبه
      </Button>
    </Question>
  )
}
