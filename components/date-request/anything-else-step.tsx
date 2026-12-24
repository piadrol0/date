"use client"

import StarBorder from "@/components/StarBorder"
import { Ticket, type TicketDetails } from "./ticket"

interface AnythingElseStepProps {
  guestName: string | null
  details: TicketDetails
  text: string
  onTextChange: (text: string) => void
  onSubmit: () => void
  onBack: () => void
}

export function AnythingElseStep({
  guestName,
  details,
  text,
  onTextChange,
  onSubmit,
  onBack,
}: AnythingElseStepProps) {
  return (
    <Ticket
      title="چیزی هست بهم بگی؟"
      description="این قسمت دو ماه دیگه پیامش میاد برام و می‌تونی هر چیزی خواستی بنویسی."
      guestName={guestName}
      details={details}
      onBack={onBack}
    >
      <label htmlFor="anything-else" className="mb-2 block text-sm font-medium">
        پیامت (اختیاری)
      </label>
      <textarea
        id="anything-else"
        dir="auto"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        className="block min-h-44 w-full resize-y rounded-xl border-2 border-input bg-white p-4 text-base leading-8 outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30"
      />
      <StarBorder
        className="mt-7 min-h-13 w-full text-base font-semibold"
        backgroundColor="#c81440"
        textColor="#ffffff"
        borderColor="#e4244f"
        color="#ffffff"
        trailColor="#c8da92"
        thickness={3}
        stars={2}
        glow={0.8}
        onClick={onSubmit}
      >
        ثبت قرار
      </StarBorder>
    </Ticket>
  )
}
