"use client"

import { useEffect, useState } from "react"
import { MessageCircle } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import type { CompanionState } from "@/lib/companion/state"
import { cn } from "@/lib/utils"
import { ChatSheet } from "./chat-sheet"
import { Orb } from "./orb"
import { useCompanion } from "./use-companion"

const WHISPER_MS = 8000
const SPEAKING_MS = 2500

interface CompanionProps {
  guest: string
  state: CompanionState
}

/**
 * Tapesh: the orb above every question. It makes a remark now and then, and tapping it opens the
 * chat. The row keeps its height, so the question below never moves. On the invitation the orb is
 * larger and makes no remarks: the answer is the guest's own.
 */
export function Companion({ guest, state }: CompanionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const companion = useCompanion(guest, state, isOpen)
  const { whisper, isPondering, dismissWhisper } = companion

  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isHeld, setIsHeld] = useState(false)

  useEffect(() => {
    setIsSpeaking(!!whisper)
    if (!whisper) return setIsHeld(false)
    const timer = setTimeout(() => setIsSpeaking(false), SPEAKING_MS)
    return () => clearTimeout(timer)
  }, [whisper])

  // It fades on its own, but not while it's being pointed at.
  useEffect(() => {
    if (!whisper || isHeld) return
    const timer = setTimeout(dismissWhisper, WHISPER_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whisper, isHeld])

  const open = () => setIsOpen(true)
  const isLarge = state.step === "invitation"

  return (
    <div dir="rtl" className={cn("mb-3 flex items-center justify-center", isLarge ? "h-36" : "h-20")}>
      <motion.div
        data-companion
        layout="position"
        layoutDependency={!!whisper}
        transition={{ type: "spring", duration: 0.6, bounce: 0.15 }}
        className={cn("relative shrink-0", isLarge ? "size-36" : "size-20")}
      >
        <Orb
          state={isPondering ? "thinking" : isSpeaking ? "speaking" : "idle"}
          size={isLarge ? 144 : 80}
          onClick={open}
          ariaLabel="گپ با تپش"
          className="motion-safe:animate-float"
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute grid place-items-center rounded-full border bg-white text-primary",
            isLarge ? "end-2 bottom-2 size-8" : "end-0 bottom-0 size-6"
          )}
        >
          <MessageCircle className={isLarge ? "size-4.5" : "size-3.5"} />
        </span>
      </motion.div>

      <div role="status" className="min-w-0 not-empty:flex-1">
        <AnimatePresence>
          {whisper && (
            <motion.button
              key={whisper}
              type="button"
              onClick={open}
              onPointerEnter={() => setIsHeld(true)}
              onPointerLeave={() => setIsHeld(false)}
              onFocus={() => setIsHeld(true)}
              onBlur={() => setIsHeld(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.4, delay: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              className="block w-full rounded-lg ps-4 text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <span dir="auto" className="line-clamp-4 text-sm leading-5 font-medium text-pretty sm:text-base sm:leading-6 sm:line-clamp-3">
                {whisper}
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <ChatSheet isOpen={isOpen} onOpenChange={setIsOpen} companion={companion} />
    </div>
  )
}
