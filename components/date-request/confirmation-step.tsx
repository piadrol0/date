"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import emailjs from "@emailjs/browser"
import { ArrowLeft, Pause, Play } from "lucide-react"
import TearTicket from "@/components/react-bits/TearTicket"
import { Button } from "@/components/ui/button"
import { gregorianToJalali } from "@/lib/utils"
import { getScene } from "@/lib/surprise"
import { activityLabels, describeDate, toPersianDigits } from "./plan"
import { Celebration } from "./celebration"
import { Question } from "./question"

export type SendStatus = "sending" | "success" | "error"

interface DateDetails {
  date: Date | null
  time: string | null
  activity: string | null
  anythingElse: string
}

interface ConfirmationStepProps {
  details: DateDetails
  /** Sent with the email. */
  userName: string
  onStatusChange?: (status: SendStatus) => void
  onTear?: () => void
}

const months = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
]

// The date format used in the email.
const formatDate = (date: Date) => {
  const [, jm, jd] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  )

  return `${jd} ${months[jm - 1]}`
}

export function ConfirmationStep({
  details,
  userName,
  onStatusChange,
  onTear,
}: ConfirmationStepProps) {
  const [status, setStatus] = useState<SendStatus>("sending")
  useEffect(() => onStatusChange?.(status), [status, onStatusChange])
  const sentRef = useRef(false)

  const send = useCallback(async () => {
    try {
      setStatus("sending")

      await emailjs.send(
        "service_mln5ozs",
        "template_d2060zs",
        {
          userName,
          date: details.date ? formatDate(details.date) : "",
          time: details.time ?? "",
          activity: details.activity ?? "",
          anythingElse: details.anythingElse ?? "",
        },
        "eI8XC4_hCdTBm5ivO"
      )

      setStatus("success")
    } catch (err) {
      console.error(err)
      setStatus("error")
    }
  }, [details, userName])

  useEffect(() => {
    if (sentRef.current) return
    sentRef.current = true
    send()
  }, [send])

  const scene = getScene(details.activity ?? "")

  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.6
    // Browsers may block this; the play button is there for that.
    audio.play().catch(() => { })
  }, [])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) audio.play().catch(() => { })
    else audio.pause()
  }

  const date = details.date && describeDate(details.date)
  const [torn, setTorn] = useState(false)
  const plan = details.activity && (activityLabels[details.activity] ?? details.activity)

  return (
    <Question
      title={
        status === "success"
          ? "قرارمون قطعی شد"
          : status === "error"
            ? "قرارمون هنوز ثبت نشده"
            : "یه لحظه صبر کن…"
      }
      description={
        <span role="status">
          {status === "sending" && "دارم قرارمون رو ثبت می‌کنم."}
          {status === "error" && "جوابت ارسال نشد. اینترنتت رو چک کن و دوباره بفرست."}
          {status === "success" && (
            <>
              {scene.text}
            </>
          )}
        </span>
      }
    >
      {status === "error" && (
        <Button size="lg" className="mb-7 w-full" onClick={send}>
          دوباره بفرست
        </Button>
      )}

      <div dir="ltr" className="relative flex justify-center">
        {status === "success" && <Celebration />}
        <TearTicket
          stubSide="left"
          width={360}
          height={184}
          stubSize={96}
          rotate={1.5}
          tearAngle={13}
          stretch={16}
          resistance={0.2}
          radius={20}
          background="#ffffff"
          stubBackground="#c81e6e"
          color="#2b0a1f"
          border={false}
          torn={torn}
          onTear={() => {
            setTorn(true)
            onTear?.()
          }}
          ariaLabel="پاره کردن ته بلیت"
          stub={
            <div dir="rtl" className="flex h-full flex-col items-center justify-center gap-2 text-center leading-6 font-semibold text-white">
              <ArrowLeft aria-hidden className="size-6 motion-safe:animate-nudge" />
              <span>
                بکش و
                <br />
                پاره کن
              </span>
            </div>
          }
        >
          <div dir="rtl" className="flex h-full items-center gap-4 px-5">
            {date && (
              <div className="shrink-0 text-center">
                <p className="display-fa text-7xl leading-none text-primary">{date.day}</p>
                <p className="display-fa mt-2 text-lg leading-none">{date.month}</p>
              </div>
            )}
            <div className="min-w-0 flex-1 border-s-2 border-dashed border-border ps-4 text-start leading-7">
              {date && <p>{date.weekday}</p>}
              {details.time && (
                <p className="text-lg font-bold">ساعت {toPersianDigits(details.time)}</p>
              )}
              {plan && <p className="font-semibold">{plan}</p>}
            </div>
          </div>
        </TearTicket>
      </div>
      <p role="status" className="mt-3 min-h-7 leading-7">
        {torn && "دیگه راه برگشت نداری."}
      </p>

      <div className="mt-4 flex items-center gap-4 rounded-xl border bg-white p-3 text-start">
        <img src="/drake.jpg" alt="" className="size-14 shrink-0 rounded-lg object-cover" />
        <p dir="ltr" className="min-w-0 flex-1 text-right leading-6 text-balance">
          {scene.mood}
        </p>
        <Button
          size="icon"
          className="size-12"
          onClick={togglePlay}
          aria-label={isPlaying ? "توقف آهنگ" : "پخش آهنگ"}
        >
          {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
        </Button>
        <audio
          ref={audioRef}
          src={scene.music}
          loop
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      </div>

    </Question>
  )
}
