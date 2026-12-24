"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import JellyRadio from "@/components/react-bits/JellyRadio"
import { describeDate, tehranNow } from "./plan"
import { Question } from "./question"

interface CalendarStepProps {
  date: Date | null
  onSelect: (date: Date) => void
}

/** Today and the seven days after it: the only days that can be picked. */
const getSelectableDays = () => {
  const today = tehranNow()
  today.setHours(0, 0, 0, 0)

  return Array.from({ length: 8 }, (_, offset) => {
    const date = new Date(today)
    date.setDate(today.getDate() + offset)
    return date
  })
}

export function CalendarStep({ date, onSelect }: CalendarStepProps) {
  const [days] = useState(getSelectableDays)
  // Tomorrow to start with, since today may already be too late.
  const [picked, setPicked] = useState(date ?? days[1])
  const { weekday, day, month } = describeDate(picked)

  return (
    <Question title="کدوم روز؟" description="هر روزی که راحتی.">
      <JellyRadio
        ariaLabel="روز قرار"
        value={String(picked.getTime())}
        onChange={(value) => setPicked(new Date(Number(value)))}
        chipColor="rgb(255 255 255 / 0.1)"
        activeColor="#ffc58a"
        textColor="#fff6e6"
        activeTextColor="#07172e"
        size="lg"
        gap={10}
        radius={24}
        swell={0.1}
        barge={4}
        className="grid! w-full grid-cols-4 px-0! [--jr-h:5.25rem]! [&_button]:w-full [&_button>span]:w-full [&_button>span]:px-0! [&_button:focus-visible>span]:ring-3 [&_button:focus-visible>span]:ring-ring"
        items={days.map((option, i) => {
          const { weekday, day } = describeDate(option)
          return {
            value: String(option.getTime()),
            label: (
              <span className="flex flex-col items-center gap-2">
                <span className="text-[0.8125rem] sm:text-base">
                  {i === 0 ? "امروز" : i === 1 ? "فردا" : weekday}
                </span>
                <span className="display-fa text-[1.75rem] leading-none">{day}</span>
              </span>
            ),
          }
        })}
      />
      <Button size="lg" className="mt-8 w-full" onClick={() => onSelect(picked)}>
        {weekday} {day} {month} خوبه
      </Button>
    </Question>
  )
}
