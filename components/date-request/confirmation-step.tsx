"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import emailjs from "@emailjs/browser"
import { Check, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import ShinyText from "@/components/ShinyText"
import TiltedCard from "@/components/TiltedCard"
import { Spinner } from "@/components/ui/spinner"
import { gregorianToJalali } from "@/lib/utils"
import { getScene } from "@/lib/surprise"
import { getPlace } from "./plan"
import { Ticket } from "./ticket"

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

export function ConfirmationStep({ details, userName, guestName }: ConfirmationStepProps) {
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

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) audio.play().catch(() => { })
    else audio.pause()
  }

  return (
    <Ticket
      title={
        status === "success"
          ? "قرارمون قطعی شد"
          : status === "error"
            ? "قرارمون هنوز ثبت نشده"
            : "داریم قرارمون رو ثبت می‌کنیم"
      }
      description={scene.text}
      guestName={guestName}
      details={details}
      torn={status === "success"}
    >
      {place && (
        <p className="text-lg">
          جایی که توی ذهنمه: <strong className="font-bold text-primary">{place}</strong>
        </p>
      )}

      <div role="status" className="mt-4 text-sm leading-6">
        {status === "sending" && (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Spinner className="size-4" />
            در حال ارسال…
          </p>
        )}
        {status === "success" && (
          <p className="flex items-center gap-2">
            <Check className="size-5 text-primary" />
            جوابت به دستم رسید.
          </p>
        )}
        {status === "error" && (
          <div className="rounded-xl bg-secondary p-4">
            <p>جوابت ارسال نشد. اینترنتت رو چک کن و دوباره بفرست.</p>
            <Button className="mt-3 h-11" onClick={send}>
              دوباره بفرست
            </Button>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center gap-4 border-t-2 border-dashed border-border pt-6">
        <div className="shrink-0">
          <TiltedCard
            imageSrc="/drake.jpg"
            altText=""
            containerWidth={96}
            containerHeight={96}
            imageWidth={96}
            imageHeight={96}
            radius={12}
            rotateAmplitude={18}
            scaleOnHover={1.1}
            showTooltip={false}
            gyroscope={false}
          />
        </div>
        <p dir="ltr" className="min-w-0 flex-1 text-right leading-6 font-medium text-balance">
          {scene.mood}
        </p>
        <Button
          size="icon"
          className="size-12 rounded-full"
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

      <p dir="ltr" className="mt-6 text-center font-display text-2xl">
        <ShinyText
          text="Take care pretty Lady"
          color="#c81440"
          shineColor="#ff9db0"
          speed={2.5}
          delay={1}
        />{" "}
        ✨
      </p>
    </Ticket>
  )
}
