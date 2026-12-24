"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { tehranNow, toPersianDigits } from "./plan"
import { Option, Ticket, type TicketDetails } from "./ticket"

interface TimeStepProps {
  guestName: string | null
  details: TicketDetails
  onSelect: (time: string) => void
  onBack: () => void
}

const timeGroups = [
  { label: "صبح و ظهر", slots: ["10:00", "12:00"] },
  { label: "بعدازظهر", slots: ["14:00", "16:00"] },
  { label: "شب", slots: ["18:00", "20:00", "21:00", "22:00"] },
]

const allSlots = timeGroups.flatMap((group) => group.slots)

const getSuggestedTime = (hour: number) => {
  if (hour < 12) return "14:00"
  if (hour < 16) return "18:00"
  return "16:00"
}

export function TimeStep({ guestName, details, onSelect, onBack }: TimeStepProps) {
  const [now] = useState(tehranNow)

  // Hours that have already gone by can't be picked for today.
  const isToday = details.date?.toDateString() === now.toDateString()
  const isAvailable = (slot: string) => !isToday || parseInt(slot) > now.getHours()

  const available = allSlots.filter(isAvailable)
  const preferred = getSuggestedTime(now.getHours())
  const suggestedTime = available.includes(preferred) ? preferred : available[0]

  const [selectedTime, setSelectedTime] = useState(
    details.time && isAvailable(details.time) ? details.time : null
  )

  return (
    <Ticket
      title="چه ساعتی بیام دنبالت؟"
      description={
        suggestedTime
          ? `پیشنهاد من ساعت ${toPersianDigits(suggestedTime)} است.`
          : "برای امروز دیگه دیر شده. برگرد و یه روز دیگه انتخاب کن."
      }
      guestName={guestName}
      details={{ ...details, time: selectedTime }}
      current="time"
      onBack={onBack}
    >
      <div className="space-y-5">
        {timeGroups.map((group) => (
          <fieldset key={group.label}>
            <legend className="mb-2 text-sm font-medium text-muted-foreground">
              {group.label}
            </legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              {group.slots.map((slot) => (
                <Option
                  key={slot}
                  name="time"
                  value={slot}
                  checked={selectedTime === slot}
                  disabled={!isAvailable(slot)}
                  onSelect={() => setSelectedTime(slot)}
                  className="items-center justify-center font-display text-2xl leading-none"
                >
                  {toPersianDigits(slot)}
                </Option>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <Button
        size="lg"
        className="mt-7 w-full"
        disabled={!selectedTime}
        onClick={() => selectedTime && onSelect(selectedTime)}
      >
        تأیید ساعت
      </Button>
    </Ticket>
  )
}
