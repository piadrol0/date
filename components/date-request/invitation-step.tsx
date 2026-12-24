"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { useSearchParams } from "next/navigation"
import { Heart } from "lucide-react"
import emailjs from "@emailjs/browser"
import { Button } from "@/components/ui/button"
import CurvedLoop from "@/components/CurvedLoop"
import ShinyText from "@/components/ShinyText"
import StarBorder from "@/components/StarBorder"
import { AnimatedWords } from "./animated-words"
import { getGuestName } from "./plan"

interface InvitationStepProps {
  onAccept: () => void
  onReject: () => void
  date: string
  time: string
  activity: string
  anythingElse: string
}

export function InvitationStep({ onAccept, onReject,
  date,
  time,
  activity,
  anythingElse, }: InvitationStepProps) {
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 })
  const [hoverCount, setHoverCount] = useState(0)
  const [attemptCount, setAttemptCount] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const yesButtonRef = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  const startTime = useRef<number>(0)

  useEffect(() => {
    startTime.current = Date.now()
  }, [])
  const [clickCount, setClickCount] = useState({
    yes: 0,
    no: 0,
  })
  const [firstInteraction, setFirstInteraction] = useState<string | null>(null)
  const id = searchParams.get("id")

  const sendEmail = async (payload: any) => {
    try {
      await emailjs.send(
        "service_mln5ozs",
        "template_d2060zs",
        {
          event: payload.event,
          personName: payload.personName,
          id: payload.id,

          date: payload.date,
          time: payload.time,
          activity: payload.activity,
          anythingElse: payload.anythingElse,

          page: payload.page,
          time_on_page: payload.time_on_page,
          decision_time: payload.decision_time,

          click_count: JSON.stringify(payload.click_count),
          first_interaction: payload.first_interaction,
          hoverCount: payload.hoverCount,
          attemptCount: payload.attemptCount,

          device: JSON.stringify(payload.device),
        },
        {
          publicKey: "eI8XC4_hCdTBm5ivO"
        }
      )

      console.log("Email sent")
    } catch (err) {
      console.error(err)
    }
  }
  const sendFinalData = (type: "yes" | "no", updatedClickCount?: { yes: number; no: number }) => {
    const now = Date.now()

    const payload = {
      event: type === "yes" ? "accept_click" : "reject_click",
      personName,
      id,

      date,
      time,
      activity,
      anythingElse,

      entry_time: startTime.current,
      decision_time: now,
      time_on_page: now - startTime.current,

      click_count: updatedClickCount ?? clickCount,
      first_interaction: firstInteraction,

      hoverCount,
      attemptCount,

      page: window.location.href,
    }

    console.log("📤 FINAL PAYLOAD:", payload)

    sendEmail(payload)
  }
  const people: Record<string, string> = {
    h7k2: "Helia",
    s9p4: "Roya",
    n3x8: "Mania",
    p5v6: "Parmida",
    p1f1: "Paniz",
    n2l1: "nazanin",
    m8m8: "Maya",
    m3e2: "Maede",
    b1b2: "Melina",
    emc2: "Atena",
    a2f8: "Asal",
    e2r3: "Nahal",
    a1a2: "Anita",
  }
  const personName = people[id || ""] || "Unknown"
  const guestName = getGuestName(id)
  const hasSentRef = useRef(false)

  useEffect(() => {
    if (hasSentRef.current) return
    hasSentRef.current = true

    const payload = {
      event: "site_opened",
      personName,
      id,

      device: {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        screen: `${window.screen.width}x${window.screen.height}`,
        mobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent),
      },

      entry_time: startTime.current,
      time_on_page: 0,
      click_count: clickCount,
      first_interaction: firstInteraction,
      page: window.location.href,
    }

    sendEmail(payload)
  }, [])
  useEffect(() => {
    document.title = guestName ?? "دعوت‌نامه"

    let favicon =
      document.querySelector("link[rel='icon']") as HTMLLinkElement | null

    if (!favicon) {
      favicon = document.createElement("link")
      favicon.rel = "icon"
      document.head.appendChild(favicon)
    }

    const icons: Record<string, string> = {
      h7k2: "/helia.jpg",
      s9p4: "/icon-dark-32x32.png",
      n3x8: "/icon-dark-32x32.png",
      p5v6: "/parmida.jpeg",
    }

    favicon.href = icons[id || ""] || "/heart.svg"
  }, [guestName, id])
  const messages = [
    "Want to go on a date with me?",
    "الان مطمئنی؟",
    "مطمئنی؟",
    "کاملا مطمئنی؟",
    "چقد سختی اه",
    "بزن آره دیگه",
    "فکر کنم دیگه باید قبول کنی",
    "وا",
    "واا",
    "وااا",
    "وااااااااااا"
  ]

  // Picked after mounting so the server and browser render the same markup.
  const [hearts, setHearts] = useState<{ id: number; style: CSSProperties }[]>([])

  useEffect(() => {
    setHearts(
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        style: {
          left: `${Math.random() * 100}%`,
          width: 12 + Math.random() * 26,
          animationDuration: `${9 + Math.random() * 9}s`,
          animationDelay: `${-Math.random() * 18}s`,
        },
      }))
    )
  }, [])

  const moveButton = useCallback(() => {
    if (!containerRef.current || !noButtonRef.current) return
    if (!firstInteraction) {
      setFirstInteraction("hover_no_button")
    }

    // Hop to a spot inside the screen that is clear of the yes button and
    // noticeably far from where the button is now.
    const button = noButtonRef.current
    const margin = 16
    const maxLeft = containerRef.current.clientWidth - button.offsetWidth - margin
    const maxTop = containerRef.current.clientHeight - button.offsetHeight - margin
    const current = button.getBoundingClientRect()
    const box = containerRef.current.getBoundingClientRect()
    const yes = yesButtonRef.current?.getBoundingClientRect()

    let left = margin
    let top = margin
    for (let i = 0; i < 20; i++) {
      left = margin + Math.random() * Math.max(0, maxLeft - margin)
      top = margin + Math.random() * Math.max(0, maxTop - margin)

      const x = left + box.left
      const y = top + box.top
      const isFar = Math.hypot(x - current.left, y - current.top) > 140
      const coversYes =
        yes &&
        x < yes.right + margin &&
        x + button.offsetWidth > yes.left - margin &&
        y < yes.bottom + margin &&
        y + button.offsetHeight > yes.top - margin
      if (isFar && !coversYes) break
    }

    setNoButtonPosition({ x: left - button.offsetLeft, y: top - button.offsetTop })
    setHoverCount((prev) => Math.min(prev + 1, messages.length - 1))
    setAttemptCount((prev) => prev + 1)
  }, [messages.length])

  const isQuestion = hoverCount === 0

  return (
    <div
      ref={containerRef}
      dir="ltr"
      className="relative isolate flex min-h-dvh flex-col justify-center overflow-hidden px-6 pt-10 pb-36 sm:px-12 sm:pb-44 lg:px-24"
    >
      <Heart
        aria-hidden
        strokeWidth={0}
        className="heartbeat absolute -right-[14vmin] -bottom-[12vmin] -z-10 size-[85vmin] fill-[#e4244f]"
      />

      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {hearts.map((heart) => (
          <Heart
            key={heart.id}
            strokeWidth={0}
            className="floating-heart absolute bottom-0 fill-[#ff8fa3]"
            style={heart.style}
          />
        ))}
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-4 -z-10 sm:bottom-0">
        <CurvedLoop
          marqueeText="Say yes"
          separator="♥"
          color="#c8da92"
          separatorColor="#ffffff"
          className="font-display"
          fontWeight={400}
          fontSize={88}
          speed={1.2}
          shape="wave"
          curveAmount={120}
          interactive={false}
        />
      </div>

      {/* Room for the whole question, so the buttons stay put when the message changes. */}
      <h1
        aria-live="polite"
        className="flex min-h-[4lh] max-w-[8em] flex-col items-start justify-center font-display text-[clamp(2.75rem,min(10vw,14vh),6.75rem)] leading-[1.08] text-white sm:min-h-[3lh]"
      >
        {isQuestion && guestName && (
          <span className="text-accent">
            <AnimatedWords dir="ltr" text={`${guestName},`} />
          </span>
        )}
        <AnimatedWords
          dir={isQuestion ? "ltr" : "rtl"}
          text={messages[hoverCount]}
        />
      </h1>

      <p className="mt-4 text-base sm:text-xl">
        <ShinyText
          text="A simple question, but an important one"
          color="#ffc9d1"
          shineColor="#ffffff"
          speed={2.5}
          delay={1}
        />{" "}
        ✨
      </p>

      <div className="mt-8 flex gap-5">
        {/* Every dodge of the no button makes this one a little bigger. */}
        <div
          ref={yesButtonRef}
          className="origin-left transition-transform duration-300"
          style={{ transform: `scale(${1 + hoverCount * 0.04})` }}
        >
          <StarBorder
            onClick={() => {
              const updated = { ...clickCount, yes: clickCount.yes + 1 }

              setClickCount(updated)

              sendFinalData("yes", updated)

              onAccept()
            }}
            backgroundColor="#c8da92"
            textColor="#3b0716"
            borderColor="#eaf4cb"
            color="#ffffff"
            trailColor="#ff5d78"
            thickness={3}
            radius={14}
            stars={2}
            glow={1}
            sparkle
            duration={4}
            className="h-14 min-w-32 font-display text-2xl font-normal"
          >
            YES
          </StarBorder>
        </div>

        <Button
          ref={noButtonRef}
          variant="outline"
          className="z-10 h-14 min-w-32 rounded-[14px] border-2 border-white/80 bg-background font-display text-2xl font-normal text-white duration-300 hover:bg-background hover:text-white focus-visible:ring-white"
          style={{
            transform: `translate(${noButtonPosition.x}px, ${noButtonPosition.y}px)`,
          }}
          onMouseEnter={moveButton}
          onTouchStart={moveButton}
          onClick={() => {
            const updated = { ...clickCount, no: clickCount.no + 1 }

            setClickCount(updated)

            sendFinalData("no", updated)
          }}
        >
          NO
        </Button>
      </div>
    </div>
  )
}
