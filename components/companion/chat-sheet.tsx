"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { ArrowUp, Eraser, X } from "lucide-react"
import { Drawer as DrawerPrimitive } from "vaul"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerDescription, DrawerOverlay, DrawerPortal, DrawerTitle } from "@/components/ui/drawer"
import { Textarea } from "@/components/ui/textarea"
import { MAX_GUEST_CHARS } from "@/lib/companion/limits"
import { cn } from "@/lib/utils"
import { Orb } from "./orb"
import type { useCompanion } from "./use-companion"

interface ChatSheetProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  companion: ReturnType<typeof useCompanion>
}

export function ChatSheet({ isOpen, onOpenChange, companion }: ChatSheetProps) {
  const { messages, reply, phase, problem, isUnanswered, send, retry, clear } = companion
  const [text, setText] = useState("")
  const isBusy = phase !== "idle"

  // Keeps the newest words in view.
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (isOpen) endRef.current?.scrollIntoView({ block: "end" })
  }, [isOpen, messages, reply, phase, isUnanswered])

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    const content = text.trim()
    if (!content || isBusy) return
    setText("")
    send(content)
  }

  const submitOnEnter = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
    e.preventDefault()
    submit()
  }

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerPortal>
        <DrawerOverlay className="bg-[#2b0a1f]/35" />
        <DrawerPrimitive.Content
          dir="rtl"
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex h-[min(80dvh,40rem)] w-full max-w-lg flex-col rounded-t-[1.25rem] border border-b-0 border-white/70 bg-card pb-[env(safe-area-inset-bottom)] outline-none"
        >
          <header className="flex items-center gap-3 border-b px-4 py-3 sm:px-6">
            <Orb state={phase} size={44} ariaLabel="" className="shrink-0" />
            <div className="min-w-0 flex-1">
              <DrawerTitle className="display-fa text-lg leading-6">تپش</DrawerTitle>
              <DrawerDescription className="leading-5">هوش مصنوعیه؛ آریا نمی‌خونه</DrawerDescription>
            </div>
            {messages.length > 0 && (
              <Button variant="ghost" size="icon" onClick={clear} aria-label="پاک کردن گپ">
                <Eraser className="size-5" />
              </Button>
            )}
            <DrawerClose asChild>
              <Button variant="ghost" size="icon" aria-label="بستن">
                <X className="size-5" />
              </Button>
            </DrawerClose>
          </header>

          <div data-vaul-no-drag className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 select-text sm:px-6">
            {messages.length === 0 && !isBusy && (
              <p className="pt-6 text-center leading-7 text-muted-foreground">هر چی تو ذهنته بگو.</p>
            )}
            <ol role="log" aria-label="گپ با تپش" aria-busy={isBusy} className="flex flex-col gap-4">
              {messages.map((message, i) => (
                <Line key={i} isGuest={message.role === "user"} text={message.content} />
              ))}
              {reply && <Line isGuest={false} text={reply} />}
            </ol>
            {phase === "thinking" && (
              <p role="status" className="mt-4 leading-7 text-muted-foreground motion-safe:animate-pulse">
                داره فکر می‌کنه…
              </p>
            )}
            {isUnanswered && (
              <div role="status" className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 leading-7 text-muted-foreground">
                {problem === "busy" ? "یه کم تند رفتیم. چند دقیقه دیگه ادامه بدیم." : "این یکی بی‌جواب موند."}
                <Button variant="soft" size="sm" onClick={retry}>
                  دوباره بپرس
                </Button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={submit} className="flex items-end gap-2 border-t px-4 py-3 sm:px-6">
            <Textarea
              aria-label="پیام به تپش"
              placeholder="یه چیزی بگو"
              dir="auto"
              rows={1}
              enterKeyHint="send"
              maxLength={MAX_GUEST_CHARS}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={submitOnEnter}
              className="max-h-32 min-h-11 resize-none rounded-xl bg-white px-4 py-2 text-base leading-7 shadow-none md:text-base"
            />
            <Button type="submit" size="icon" disabled={isBusy || !text.trim()} aria-label="بفرست">
              <ArrowUp className="size-5" />
            </Button>
          </form>
        </DrawerPrimitive.Content>
      </DrawerPortal>
    </Drawer>
  )
}

/** The guest's words sit in a bubble; Tapesh just talks. */
function Line({ isGuest, text }: { isGuest: boolean; text: string }) {
  return (
    <li
      dir="auto"
      className={cn(
        "max-w-[85%] leading-7 whitespace-pre-wrap wrap-anywhere",
        isGuest ? "self-end rounded-2xl rounded-ee-md bg-secondary px-4 py-2" : "self-start"
      )}
    >
      {text}
    </li>
  )
}
