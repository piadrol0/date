"use client"

import FoldSend from "@/components/react-bits/FoldSend"
import { Textarea } from "@/components/ui/textarea"
import { Question } from "./question"

interface AnythingElseStepProps {
  /** Everything picked so far, for a last look before it's sent. */
  summary: string
  text: string
  onTextChange: (text: string) => void
  onSubmit: () => void
}

export function AnythingElseStep({ summary, text, onTextChange, onSubmit }: AnythingElseStepProps) {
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
        className="max-h-60 min-h-28 resize-none rounded-3xl border-white/20 bg-white/10 px-5 py-4 text-base leading-7 shadow-none md:text-base"
      />
      <p className="mt-3 text-sm text-muted-foreground">{summary}</p>
      {/* Folds the note and flies off with it; the next step does the sending. */}
      <div dir="ltr" className="mt-6">
        <FoldSend
          label="ثبت قرار"
          pendingLabel="در حال ارسال"
          successLabel="رفت"
          onSuccess={onSubmit}
          background="linear-gradient(100deg, #ffdc9c, #ffa877)"
          color="#07172e"
          successColor="#07172e"
          width={260}
          height={60}
          radius={30}
          className="text-lg! font-semibold! tracking-normal!"
        />
      </div>
    </Question>
  )
}
