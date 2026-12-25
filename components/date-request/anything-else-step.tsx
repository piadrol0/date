"use client"

import { CalendarDays, Clock } from "lucide-react"
import FoldSend from "@/components/react-bits/FoldSend"
import { Textarea } from "@/components/ui/textarea"
import { activityIcons } from "./activities"
import { activityLabels, describeDate, toPersianDigits, type PlanDetails } from "./plan"
import { Question } from "./question"

interface AnythingElseStepProps {
  /** Everything picked so far, for a last look before it's sent. */
  details: PlanDetails
  text: string
  onTextChange: (text: string) => void
  onSubmit: () => void
}

export function AnythingElseStep({ details, text, onTextChange, onSubmit }: AnythingElseStepProps) {
  const { date, time, activity } = details
  const day = date && describeDate(date)
  const picks = [
    day && { icon: <CalendarDays />, label: `${day.weekday} ${day.day} ${day.month}` },
    time && { icon: <Clock />, label: `ساعت ${toPersianDigits(time)}` },
    activity && { icon: activityIcons[activity]?.icon, label: activityLabels[activity] },
  ].filter((pick) => !!pick)

  return (
    <Question
      title="چیزی هست بهم بگی؟"
      description="این قسمت دو ماه دیگه پیامش میاد برام و می‌تونی هر چیزی خواستی بنویسی."
    >
      <Textarea
        aria-label="پیامت (اختیاری)"
        placeholder="اختیاری"
        dir="auto"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        className="max-h-60 min-h-28 resize-none rounded-xl bg-white px-4 py-4 text-base leading-7 shadow-none md:text-base"
      />
      <ul className="mt-4 flex flex-wrap justify-center gap-2">
        {picks.map(({ icon, label }) => (
          <li
            key={label}
            className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold [&>svg]:size-4 [&>svg]:text-primary"
          >
            {icon}
            {label}
          </li>
        ))}
      </ul>
      {/* Folds the note and flies off with it; the next step does the sending. */}
      <div dir="ltr" className="mt-6">
        <FoldSend
          label="ثبت قرار"
          pendingLabel="در حال ارسال"
          successLabel="رفت"
          onSuccess={onSubmit}
          background="#c81e6e"
          color="#ffffff"
          successColor="#ffffff"
          width={260}
          height={56}
          radius={12}
          className="text-lg! font-semibold! tracking-normal!"
        />
      </div>
    </Question>
  )
}
