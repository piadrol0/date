"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChoiceGrid } from "./choice-grid"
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
      <ChoiceGrid
        label="روز قرار"
        value={String(picked.getTime())}
        onChange={(value) => setPicked(new Date(Number(value)))}
        options={days.map((option, i) => {
          const { weekday, day } = describeDate(option)
          return {
            value: String(option.getTime()),
            label: (
              <span className="flex flex-col items-center gap-1.5 py-3">
                <span className="text-[0.8125rem] sm:text-sm">
                  {i === 0 ? "امروز" : i === 1 ? "فردا" : weekday}
                </span>
                <span className="display-fa text-2xl leading-none">{day}</span>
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
