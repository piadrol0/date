"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { FORGET_HEADER, MAX_MESSAGES, MAX_REPLY_CHARS } from "@/lib/companion/limits"
import type { CompanionMessage, CompanionState, Step, WhisperEvent } from "@/lib/companion/state"

const KEPT_MESSAGES = 40
/** Lets the new step settle before Tapesh notices it. */
const WHISPER_DELAY_MS = 700
/** A remark that comes later than this has missed its moment. */
const WHISPER_TIMEOUT_MS = 12_000

const order: Step[] = ["invitation", "calendar", "time", "activity", "anythingElse", "confirmation"]

const storageKey = (guest: string) => `tapesh:${guest}`

const loadHistory = (guest: string): CompanionMessage[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(guest)) ?? "[]")
    if (!Array.isArray(saved)) return []
    return saved.filter(
      (message) => (message?.role === "user" || message?.role === "assistant") && typeof message.content === "string"
    )
  } catch {
    return []
  }
}

const saveHistory = (guest: string, messages: CompanionMessage[]) => {
  try {
    if (messages.length > 0) localStorage.setItem(storageKey(guest), JSON.stringify(messages.slice(-KEPT_MESSAGES)))
    else localStorage.removeItem(storageKey(guest))
  } catch {
    // Storage can be switched off or full; the chat then lasts until the page is closed.
  }
}

/** Which remark this moment calls for, if any. Nothing on the invitation or while the note is written. */
const pickEvent = (state: CompanionState, cameBack: boolean): WhisperEvent | null => {
  if (cameBack || (state.step === "time" && state.changed.includes("date"))) return "reconsidered"
  if (state.step === "calendar") return "arrived"
  if (state.step === "activity") return "planned"
  if (state.step === "confirmation" && state.sending === "success") return "confirmed"
  return null
}

export type Problem = "busy" | "failed"

/** The conversation with Tapesh: the guest's chat, and the odd whisper about what they pick. */
export function useCompanion(guest: string, state: CompanionState, isOpen: boolean) {
  const [messages, setMessages] = useState(() => loadHistory(guest))
  /** Messages the server hasn't answered yet. They stay out of storage: it may ask to forget one. */
  const [unsaved, setUnsaved] = useState<CompanionMessage[]>([])
  const [reply, setReply] = useState("")
  const [phase, setPhase] = useState<"idle" | "thinking" | "speaking">("idle")
  const [problem, setProblem] = useState<Problem | null>(null)
  const [whisper, setWhisper] = useState<string | null>(null)
  const [isPondering, setIsPondering] = useState(false)

  const latest = useRef({ messages, state })
  useEffect(() => {
    latest.current = { messages, state }
  })

  useEffect(
    () => saveHistory(guest, messages.filter((message) => !unsaved.includes(message))),
    [guest, messages, unsaved]
  )

  const ask = useCallback(
    (history: CompanionMessage[], signal: AbortSignal, event?: WhisperEvent) =>
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guest,
          state: latest.current.state,
          messages: history
            .slice(-MAX_MESSAGES)
            .map((message) => ({ ...message, content: message.content.slice(0, MAX_REPLY_CHARS) })),
          event,
        }),
        signal,
      }),
    [guest]
  )

  /* Whispers: each kind once per visit, and at most one on any step. */

  const { step, sending } = state
  const lastStep = useRef(step)
  const usedEvents = useRef(new Set<WhisperEvent>())
  const usedSteps = useRef(new Set<Step>())

  useEffect(() => {
    const cameBack = order.indexOf(step) < order.indexOf(lastStep.current)
    lastStep.current = step
    if (isOpen) return

    const event = pickEvent(latest.current.state, cameBack)
    if (!event || usedEvents.current.has(event) || usedSteps.current.has(step)) return

    const controller = new AbortController()
    const start = setTimeout(async () => {
      usedEvents.current.add(event)
      setIsPondering(true)
      const timeout = setTimeout(() => controller.abort(), WHISPER_TIMEOUT_MS)
      try {
        const response = await ask(latest.current.messages, controller.signal, event)
        const text = response.status === 200 ? await response.text() : ""
        if (text && !controller.signal.aborted) {
          usedSteps.current.add(step)
          setWhisper(text)
          setMessages((prev) => [...prev, { role: "assistant", content: text, event }])
        }
      } catch {
        // A whisper that doesn't come is simply not there.
      } finally {
        clearTimeout(timeout)
        setIsPondering(false)
      }
    }, WHISPER_DELAY_MS)

    return () => {
      clearTimeout(start)
      controller.abort()
    }
  }, [ask, step, sending, isOpen])

  // A whisper belongs to its step, and the chat shows it anyway.
  useEffect(() => () => setWhisper(null), [step, isOpen])

  /* The chat. */

  const answering = useRef<AbortController | null>(null)
  useEffect(() => () => answering.current?.abort(), [])

  const answer = async (history: CompanionMessage[]) => {
    const controller = new AbortController()
    answering.current?.abort()
    answering.current = controller
    setProblem(null)
    setReply("")
    setPhase("thinking")

    let failure: Problem | null = null
    let text = ""
    try {
      const response = await ask(history, controller.signal)
      const question = history.at(-1)
      if (response.headers.has(FORGET_HEADER)) setMessages((prev) => prev.filter((message) => message !== question))
      setUnsaved((prev) => prev.filter((message) => message !== question))
      if (!response.ok || !response.body) {
        failure = response.status === 429 ? "busy" : "failed"
      } else {
        const decoder = new TextDecoder()
        const reader = response.body.getReader()
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
          text += decoder.decode(chunk.value, { stream: true })
          if (controller.signal.aborted) return
          setPhase("speaking")
          setReply(text)
        }
      }
    } catch {
      failure = "failed"
    }

    // Cleared, or a newer message took over.
    if (controller.signal.aborted) return
    if (failure) setProblem(failure)
    else setMessages((prev) => [...prev, { role: "assistant", content: text.trim() }])
    setReply("")
    setPhase("idle")
  }

  const send = (content: string) => {
    const message: CompanionMessage = { role: "user", content }
    const history = [...messages, message]
    setUnsaved((prev) => [...prev, message])
    setMessages(history)
    answer(history)
  }

  const clear = () => {
    answering.current?.abort()
    setMessages([])
    setUnsaved([])
    setReply("")
    setPhase("idle")
    setProblem(null)
  }

  return {
    messages,
    reply,
    phase,
    problem,
    whisper,
    isPondering,
    /** The guest's last message has no answer: it failed, or the page was closed too soon. */
    isUnanswered: phase === "idle" && messages.at(-1)?.role === "user",
    send,
    retry: () => answer(messages),
    clear,
    dismissWhisper: () => setWhisper(null),
  }
}
