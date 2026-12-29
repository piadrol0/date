import { z } from "zod"
import { describeDate, activityLabels, getGuestName, guestIds, tehranNow } from "@/components/date-request/plan"
import { MAX_GUEST_CHARS, MAX_MESSAGES, MAX_REPLY_CHARS } from "./limits"

/*
 * What the invitation tells Tapesh. Everything is an enum, a flag or a number, so nothing the
 * guest types can end up here. The private note is left out on purpose, even whether it exists.
 */

const steps = ["invitation", "calendar", "time", "activity", "anythingElse", "confirmation"] as const
const times = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "21:00", "22:00"] as const
const activities = ["restaurant", "cafe", "park", "museum", "cat", "movie", "bowling"] as const
const events = ["arrived", "planned", "reconsidered", "confirmed"] as const

export type Step = (typeof steps)[number]
export type WhisperEvent = (typeof events)[number]

const stateSchema = z.object({
  step: z.enum(steps),
  /** yyyy-mm-dd */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  time: z.enum(times).nullable(),
  activity: z.enum(activities).nullable(),
  /** The guest picked "surprise" and the site chose the activity. */
  surprise: z.boolean(),
  /** How often the NO button ran away. */
  dodges: z.number().int().min(0).max(10),
  /** The answers the guest went back and changed. */
  changed: z.array(z.enum(["date", "time", "activity"])).max(3),
  sending: z.enum(["sending", "success", "error"]).nullable(),
  torn: z.boolean(),
})

const messageSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(MAX_GUEST_CHARS) }),
  z.object({
    role: z.literal("assistant"),
    content: z.string().trim().min(1).max(MAX_REPLY_CHARS),
    /** Set when this line was a whisper. */
    event: z.enum(events).optional(),
  }),
])

export const requestSchema = z.object({
  guest: z.string().refine((id) => guestIds.includes(id)),
  state: stateSchema,
  messages: z.array(messageSchema).max(MAX_MESSAGES),
  /** Asks for a whisper. Without it, the last message is the guest's and wants an answer. */
  event: z.enum(events).optional(),
})

export type CompanionState = z.infer<typeof stateSchema>
export type CompanionMessage = z.infer<typeof messageSchema>
export type CompanionRequest = z.infer<typeof requestSchema>

const DAY = 24 * 60 * 60 * 1000

const stepNames: Record<Step, string> = {
  invitation: "looking at the question",
  calendar: "choosing the day",
  time: "choosing the time",
  activity: "choosing the activity",
  anythingElse: "the optional private note, the last thing before the plan is sent",
  confirmation: "the ticket",
}

/** The picked day in Persian with how far away it is, or null if it isn't one of the days on offer. */
const describePickedDay = (date: string, now: Date) => {
  const [year, month, day] = date.split("-").map(Number)
  const picked = new Date(year, month - 1, day)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const distance = Math.round((picked.getTime() - today.getTime()) / DAY)
  // A day early is fine: midnight may have passed since it was picked.
  if (!(distance >= -1 && distance <= 7)) return null

  const words = describeDate(picked)
  const when =
    distance < 0 ? "yesterday" : distance === 0 ? "today" : distance === 1 ? "tomorrow" : `in ${distance} days`
  return `${words.weekday} ${words.day} ${words.month} (${when})`
}

/** The state as plain lines for the model. */
export const describeState = (guest: string, state: CompanionState, now = tehranNow()) => {
  const { step, date, time, activity, surprise, dodges, changed, sending, torn } = state
  const clock = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  const today = describeDate(now)
  const day = date && describePickedDay(date, now)

  return [
    `Now in Tehran: ${today.weekday} ${today.day} ${today.month}, ${clock}`,
    `Guest: ${getGuestName(guest)}`,
    `Step: ${steps.indexOf(step) + 1} of ${steps.length}, ${stepNames[step]}`,
    `Day: ${day || "not picked yet"}`,
    `Time: ${time ?? "not picked yet"}`,
    `Activity: ${
      activity ? `${activityLabels[activity]}${surprise ? " (chosen at random: the guest picked surprise)" : ""}` : "not picked yet"
    }`,
    step === "invitation"
      ? "Has not answered YES yet"
      : dodges === 0
        ? "Said YES without going for the NO button"
        : `The NO button dodged them ${dodges >= 10 ? "10 or more" : dodges} time${dodges === 1 ? "" : "s"} before YES`,
    changed.length > 0 && `Went back and changed: ${changed.join(", ")}`,
    sending === "sending" && "The plan is being sent to Arya right now",
    sending === "success" && "The plan has reached Arya. It is settled",
    sending === "error" && "Sending the plan failed. The page shows a button to send it again",
    torn && "Tore the stub off the ticket",
  ]
    .filter(Boolean)
    .join("\n")
}
