"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { describeDate, tehranNow } from "./plan"
import { Option, Ticket, type TicketDetails } from "./ticket"

interface CalendarStepProps {
  guestName: string | null
  details: TicketDetails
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

export function CalendarStep({ guestName, details, onSelect }: CalendarStepProps) {
  const [days] = useState(getSelectableDays)
  const [selectedDate, setSelectedDate] = useState(details.date)

  return (
    <Ticket
      title="روز رو انتخاب کن"
      description="از امروز تا یک هفته‌ی دیگه، هر روزی که راحتی."
      guestName={guestName}
      details={{ ...details, date: selectedDate }}
      current="date"
    >
      <fieldset>
        <legend className="sr-only">روز قرار</legend>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {days.map((date, i) => {
            const { weekday, day, month } = describeDate(date)
            return (
              <Option
                key={date.getTime()}
                name="date"
                value={String(i)}
                checked={selectedDate?.getTime() === date.getTime()}
                onSelect={() => setSelectedDate(date)}
                className="flex-col items-center px-0 text-center"
              >
                <span className="text-xs leading-5 font-medium sm:text-sm">
                  {i === 0 ? "امروز" : i === 1 ? "فردا" : weekday}
                </span>
                <span className="font-display text-4xl leading-tight">{day}</span>
                <span className="text-sm">{month}</span>
              </Option>
            )
          })}
        </div>
      </fieldset>

      <Button
        size="lg"
        className="mt-7 w-full"
        disabled={!selectedDate}
        onClick={() => selectedDate && onSelect(selectedDate)}
      >
        تأیید روز
      </Button>
    </Ticket>
  )
}
