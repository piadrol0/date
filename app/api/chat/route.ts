import { GroqError, streamReply, type Turn } from "@/lib/companion/groq"
import { FORGET_HEADER } from "@/lib/companion/limits"
import { isOwnerCode, isOwnerSession, startOwnerSession } from "@/lib/companion/owner"
import { getPersona, ownerGreeting, siteEvent } from "@/lib/companion/prompt"
import { allowRequest } from "@/lib/companion/rate-limit"
import { describeState, requestSchema, type CompanionRequest } from "@/lib/companion/state"

export const maxDuration = 30

const MAX_BODY_CHARS = 40_000

const refuse = (status: number) => new Response(null, { status })

/** Browsers always send Origin with a POST, so only pages of this site get through. */
const isSameOrigin = (request: Request) => {
  const origin = request.headers.get("origin")
  try {
    return !!origin && new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

const readRequest = async (request: Request) => {
  const body = await request.text()
  if (body.length > MAX_BODY_CHARS) return null
  try {
    return requestSchema.safeParse(JSON.parse(body)).data ?? null
  } catch {
    return null
  }
}

/** Every whisper answers a site event, so it goes back in with the event in front of it. */
const toTurns = ({ messages, event }: CompanionRequest) => {
  const turns = messages.flatMap((message): Turn[] => {
    // Only there if an earlier try got lost on the way. It never goes to the model.
    if (message.role === "user" && isOwnerCode(message.content)) return []
    if (message.role === "user") return [{ role: "user", content: message.content }]
    const reply: Turn = { role: "assistant", content: message.content }
    return message.event ? [{ role: "user", content: siteEvent(message.event) }, reply] : [reply]
  })
  if (event) turns.push({ role: "user", content: siteEvent(event) })
  // The history is cut to length, which can leave an answer without its question at the start.
  while (turns[0]?.role === "assistant") turns.shift()
  return turns
}

const readWhisper = async (words: AsyncGenerator<string, boolean>) => {
  let text = ""
  let next = await words.next()
  for (; !next.done; next = await words.next()) text += next.value
  text = text.trim()
  const isUsable = next.value && text && !/^\W*SKIP\b/i.test(text)
  return isUsable ? new Response(text) : refuse(204)
}

export async function POST(request: Request) {
  if (!process.env.GROQ_API_KEY) return refuse(404)
  if (!isSameOrigin(request)) return refuse(403)

  const input = await readRequest(request)
  if (!input) return refuse(400)

  const ip = request.headers.get("x-real-ip") ?? "unknown"
  if (!allowRequest([`ip:${ip}`, `guest:${input.guest}`])) return refuse(429)

  // After the limit above, which is what keeps the code from being guessed.
  const last = input.messages.at(-1)
  if (!input.event && last?.role === "user" && isOwnerCode(last.content)) {
    await startOwnerSession(input.guest)
    return new Response(ownerGreeting, { headers: { [FORGET_HEADER]: "1", "Cache-Control": "no-store" } })
  }

  const turns = toTurns(input)
  if (turns.at(-1)?.role !== "user") return refuse(400)

  // Ends the call to Groq when the guest stops listening.
  const stop = new AbortController()
  const persona = getPersona(await isOwnerSession(input.guest))
  const system = `${persona}\n\n# Invitation state\n${describeState(input.guest, input.state)}`
  const words = streamReply(system, turns, AbortSignal.any([request.signal, stop.signal]))

  try {
    if (input.event) return await readWhisper(words)

    // Waits for the first words, so a failure before them still gets a proper status.
    const first = await words.next()
    if (first.done) return refuse(502)

    const encoder = new TextEncoder()
    return new Response(
      new ReadableStream<Uint8Array>({
        start: (controller) => controller.enqueue(encoder.encode(first.value)),
        async pull(controller) {
          try {
            const next = await words.next()
            if (next.done) controller.close()
            else controller.enqueue(encoder.encode(next.value))
          } catch (error) {
            logError(error)
            controller.error(error)
          }
        },
        cancel: () => stop.abort(),
      }),
      { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } }
    )
  } catch (error) {
    if (request.signal.aborted) return refuse(499)
    logError(error)
    return refuse(error instanceof GroqError && error.status === 429 ? 429 : 502)
  }
}

/** Only what went wrong, never the conversation. */
const logError = (error: unknown) => {
  if (error instanceof GroqError) console.error("companion: Groq", error.message)
  else console.error("companion:", error instanceof Error ? error.name : "unknown error")
}
