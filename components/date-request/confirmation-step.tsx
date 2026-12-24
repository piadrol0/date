"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import emailjs from "@emailjs/browser"
import { Pause, Play } from "lucide-react"
import CurvedLoop from "@/components/react-bits/CurvedLoop"
import TearTicket from "@/components/react-bits/TearTicket"
import { Button } from "@/components/ui/button"
import TiltedCard from "@/components/TiltedCard"
import { gregorianToJalali } from "@/lib/utils"
import { getScene } from "@/lib/surprise"
import { activityLabels, describeDate, getPlace, toPersianDigits } from "./plan"
import type { OrbState } from "./date-request-flow"
import { Question } from "./question"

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
  /** Shown on screen. */
  guestName: string | null
  onOrbChange: (state: OrbState) => void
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
  guestName,
  onOrbChange,
}: ConfirmationStepProps) {
  const [status, setStatus] = useState<"sending" | "success" | "error">("sending")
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
  const place = details.activity ? getPlace(details.activity, details.time) : null

  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.6
    // Browsers may block this; the play button is there for that.
    audio.play().catch(() => { })
  }, [])

  // The orb thinks while the answer is sending.
  useEffect(() => {
    onOrbChange(status === "sending" ? "thinking" : "listening")
  }, [status, onOrbChange])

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
              {guestName && (
                <>
                  <bdi>{guestName}</bdi>،{" "}
                </>
              )}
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

      <div dir="ltr" className="flex justify-center">
        <TearTicket
          orientation="vertical"
          width={300}
          height={390}
          stubSize={92}
          radius={28}
          background="#fff0d6"
          stubBackground="#ffa877"
          color="#07172e"
          border={false}
          torn={torn}
          onTear={() => setTorn(true)}
          ariaLabel="پاره کردن ته بلیت"
          stub={
            <div dir="rtl" className="flex h-full items-center justify-center font-semibold">
              ته بلیت رو بکش و پاره کن
            </div>
          }
        >
          <div dir="rtl" className="flex h-full flex-col items-center justify-center text-center">
            {date && (
              <>
                <p className="text-lg">{date.weekday}</p>
                <p className="display-fa bg-[linear-gradient(120deg,#f0602e,#d94a35_50%,#b8324a)] bg-clip-text text-8xl leading-[1.15] text-transparent">
                  {date.day}
                </p>
                <p className="display-fa text-2xl leading-none">{date.month}</p>
              </>
            )}
            <p className="mt-5 text-lg font-semibold">
              {details.time && `ساعت ${toPersianDigits(details.time)}`}
            </p>
            <p>{[plan, place].filter(Boolean).join("، ")}</p>
          </div>
        </TearTicket>
      </div>
      <p role="status" className="mt-3 min-h-7 leading-7">
        {torn && "دیگه راه برگشت نداری."}
      </p>

      <div className="mt-4 flex items-center gap-4 rounded-3xl border border-white/20 bg-white/10 p-3 text-start">
        <div className="shrink-0">
          <TiltedCard
            imageSrc="/drake.jpg"
            altText=""
            containerWidth={64}
            containerHeight={64}
            imageWidth={64}
            imageHeight={64}
            radius={16}
            rotateAmplitude={18}
            scaleOnHover={1.08}
            showTooltip={false}
            gyroscope={false}
          />
        </div>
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

      <div dir="ltr" className="display -mx-6 mt-10 -mb-2 overflow-hidden pb-4 sm:-mx-10">
        <CurvedLoop
          marqueeText="Take care pretty Lady ✨"
          speed={1.2}
          curveAmount={130}
          fontSize={100}
          fontWeight={400}
          color="#ffd79a"
          edgeFade={12}
        />
      </div>
    </Question>
  )
}
