"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import emailjs from "@emailjs/browser"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useGuest } from "./use-guest"

const OPENED_KEY = "invitation-opened"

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
  "وااااااااااا",
]

/** Tells us the link was opened. Once per visit, so refreshing doesn't send it again. */
const reportOpened = async (id: string | null, personName: string) => {
  const key = `${OPENED_KEY}:${id ?? ""}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
  } catch {
    // Storage can be switched off; the email still matters more.
  }

  try {
    await emailjs.send(
      "service_mln5ozs",
      "template_d2060zs",
      {
        event: "site_opened",
        personName,
        id,
        page: window.location.href,
        device: JSON.stringify({
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language,
          screen: `${window.screen.width}x${window.screen.height}`,
          mobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent),
        }),
      },
      { publicKey: "eI8XC4_hCdTBm5ivO" }
    )
  } catch (err) {
    console.error(err)
  }
}

export function InvitationStep({ onAccept }: { onAccept: (dodges: number) => void }) {
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 })
  const [dodges, setDodges] = useState(0)
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const noSpotRef = useRef<HTMLSpanElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const yesButtonRef = useRef<HTMLDivElement>(null)
  const { id, name: guestName } = useGuest()

  const reportedRef = useRef(false)
  useEffect(() => {
    if (reportedRef.current) return
    reportedRef.current = true
    reportOpened(id, guestName ?? "Unknown")
  }, [id, guestName])

  useEffect(() => {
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
  }, [id])

  const moveButton = useCallback(() => {
    const button = noButtonRef.current
    // Where the button sits when it hasn't moved.
    const spot = noSpotRef.current?.getBoundingClientRect()
    if (!button || !spot) return

    // Hop to a spot inside the screen that is clear of the yes button, the words and the chat
    // button, and noticeably far from where the button is now.
    const margin = 16
    const maxLeft = document.documentElement.clientWidth - button.offsetWidth - margin
    const maxTop = window.innerHeight - button.offsetHeight - margin
    const current = button.getBoundingClientRect()
    const yes = yesButtonRef.current?.getBoundingClientRect()
    const heading = headingRef.current?.getBoundingClientRect()
    const chat = document.querySelector("[data-companion]")?.getBoundingClientRect()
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
      if (isFar && !covers(yes, left, top) && !covers(heading, left, top) && !covers(chat, left, top)) break
    }

    setNoButtonPosition({ x: left - spot.left, y: top - spot.top })
    setDodges((prev) => Math.min(prev + 1, messages.length - 1))
  }, [])

  const isQuestion = dodges === 0

  return (
    <div dir="ltr" className="text-center">
      {/* The room is fixed, so the buttons stay put when the words change. */}
      <h1
        ref={headingRef}
        aria-live="polite"
        dir={isQuestion ? "ltr" : "rtl"}
        className={cn(
          "flex min-h-[7.5rem] items-center justify-center text-[clamp(1.875rem,8.5vw,2.75rem)] leading-[1.2] sm:min-h-[9rem]",
          isQuestion ? "display" : "display-fa"
        )}
      >
        <span className="text-balance wrap-anywhere">
          {isQuestion && guestName && (
            <>
              <bdi>{guestName}</bdi>,{" "}
            </>
          )}
          {messages[dodges]}
        </span>
      </h1>

      <p className="mt-2 text-balance text-muted-foreground sm:text-lg">
        A simple question, but an important one{"\u00a0"}✨
      </p>

      {/* A ticket's tear line, like the one at the end. */}
      <div aria-hidden className="my-6 flex items-center gap-3 text-[#e0408f]">
        <span className="flex-1 border-t-2 border-dashed border-border" />
        <Heart className="size-4 fill-current" />
        <span className="flex-1 border-t-2 border-dashed border-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Every dodge of the no button makes this one a little bigger. */}
        <div
          ref={yesButtonRef}
          className="transition-transform duration-300"
          style={{ transform: `scale(${1 + dodges * 0.02})` }}
        >
          <Button size="lg" className="w-full text-lg font-bold" onClick={() => onAccept(dodges)}>
            YES
          </Button>
        </div>

        <span ref={noSpotRef} className="relative z-10">
          <Button
            ref={noButtonRef}
            size="lg"
            variant="soft"
            className="w-full text-lg font-bold transition-transform duration-300"
            style={{
              transform: `translate(${noButtonPosition.x}px, ${noButtonPosition.y}px)`,
            }}
            onMouseEnter={moveButton}
            onTouchStart={moveButton}
            // Pressed with the keyboard.
            onClick={(e) => e.detail === 0 && moveButton()}
          >
            NO
          </Button>
        </span>
      </div>
    </div>
  )
}
