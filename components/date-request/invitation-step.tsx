"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import emailjs from "@emailjs/browser"
import Magnet from "@/components/react-bits/Magnet"
import SplitText from "@/components/react-bits/SplitText"
import StarBorder from "@/components/react-bits/StarBorder"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useGuest } from "./use-guest"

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
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const noSpotRef = useRef<HTMLSpanElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const yesButtonRef = useRef<HTMLDivElement>(null)
  const startTime = useRef<number>(0)

  useEffect(() => {
    startTime.current = Date.now()
  }, [])
  const [clickCount, setClickCount] = useState({
    yes: 0,
    no: 0,
  })
  const [firstInteraction, setFirstInteraction] = useState<string | null>(null)
  const { id, name: guestName } = useGuest()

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
  const personName = guestName ?? "Unknown"
  const isPersianName = /\p{Script=Arabic}/u.test(guestName ?? "")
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

    favicon.href = icons[id || ""] || "/flower.svg"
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

  const moveButton = useCallback(() => {
    const button = noButtonRef.current
    // Where the button sits when it hasn't moved.
    const spot = noSpotRef.current?.getBoundingClientRect()
    if (!button || !spot) return
    if (!firstInteraction) {
      setFirstInteraction("hover_no_button")
    }

    // Hop to a spot inside the screen that is clear of the yes button and the words, and
    // noticeably far from where the button is now.
    const margin = 16
    const maxLeft = document.documentElement.clientWidth - button.offsetWidth - margin
    const maxTop = window.innerHeight - button.offsetHeight - margin
    const current = button.getBoundingClientRect()
    const yes = yesButtonRef.current?.getBoundingClientRect()
    const heading = headingRef.current?.getBoundingClientRect()
    const covers = (box: DOMRect | undefined, x: number, y: number) =>
      box &&
      x < box.right + margin &&
      x + button.offsetWidth > box.left - margin &&
      y < box.bottom + margin &&
      y + button.offsetHeight > box.top - margin

    let left = margin
    let top = margin
    for (let i = 0; i < 60; i++) {
      left = margin + Math.random() * Math.max(0, maxLeft - margin)
      top = margin + Math.random() * Math.max(0, maxTop - margin)

      const isFar = Math.hypot(left - current.left, top - current.top) > 140
      if (isFar && !covers(yes, left, top) && !covers(heading, left, top)) break
    }

    setNoButtonPosition({ x: left - spot.left, y: top - spot.top })
    setHoverCount((prev) => Math.min(prev + 1, messages.length - 1))
    setAttemptCount((prev) => prev + 1)
  }, [messages.length])

  const isQuestion = hoverCount === 0

  // The step fades out for a moment, long enough for a second click.
  const acceptedRef = useRef(false)
  const accept = () => {
    if (acceptedRef.current) return
    acceptedRef.current = true

    const updated = { ...clickCount, yes: clickCount.yes + 1 }

    setClickCount(updated)

    sendFinalData("yes", updated)

    onAccept()
  }

  return (
    <div dir="ltr" className="text-center">
      {/* Room for the whole question, so the buttons stay put when the words change. */}
      <h1
        ref={headingRef}
        aria-live="polite"
        className={cn(
          "display flex flex-col items-center",
          guestName ? "min-h-[9.5rem] sm:min-h-[12rem]" : "min-h-[5rem] justify-end"
        )}
      >
        {guestName && (
          // Long names are set smaller so they fit.
          <span
            style={{
              fontSize: `clamp(1.25rem, ${Math.min(16, 140 / guestName.length)}vw, ${Math.min(6.5, 90 / guestName.length)}rem)`,
            }}
          >
          <SplitText
            tag="span"
            text={isPersianName ? `${guestName}،` : `${guestName},`}
            // Persian letters come apart if they're split.
            splitType={isPersianName ? "words" : "chars"}
            effect="flip"
            trigger="load"
            hoverEffect="wave"
            delay={70}
            duration={1}
            className={cn("text-primary", isPersianName ? "font-sans font-bold leading-[1.3]" : "leading-none")}
          />
          </span>
        )}
        {/* Changes at once, with no animation. */}
        <span
          dir={isQuestion ? "ltr" : "rtl"}
          className={cn(
            "mt-3 text-[clamp(1.75rem,7.5vw,3rem)] text-balance sm:mt-5",
            isQuestion ? "max-w-[16ch] leading-[1.15] sm:max-w-none" : "display-fa font-sans leading-[1.3]"
          )}
        >
          {messages[hoverCount]}
        </span>
      </h1>

      <p className="mt-5 text-balance text-foreground sm:text-lg">
        A simple question, but an important one{"\u00a0"}✨
      </p>

      <div className="mt-8 flex items-center justify-center gap-4">
        {/* Every dodge of the no button makes this one a little bigger. */}
        <div
          ref={yesButtonRef}
          className="transition-transform duration-300"
          style={{ transform: `scale(${1 + hoverCount * 0.04})` }}
        >
          <Magnet padding={70} magnetStrength={4}>
            <StarBorder
              onClick={accept}
              color="#ffffff"
              trailColor="#ff8a5c"
              backgroundColor="linear-gradient(110deg, #ffdc9c, #ffa877)"
              textColor="#07172e"
              borderColor="rgb(255 255 255 / 0.35)"
              radius={999}
              thickness={2}
              stars={2}
              glow={1}
              duration={4}
              className="h-14 min-w-32 text-lg font-bold! focus-visible:ring-3 focus-visible:ring-white"
            >
              YES
            </StarBorder>
          </Magnet>
        </div>

        <span ref={noSpotRef} className="relative z-10 inline-block">
          <Button
            ref={noButtonRef}
            size="lg"
            variant="soft"
            className="h-14 min-w-28 bg-[#12345a] text-lg font-bold transition-transform duration-300 hover:bg-[#12345a]"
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
        </span>
      </div>
    </div>
  )
}
