import Anthropic from "@anthropic-ai/sdk"
import { persona, siteEvent } from "@/lib/companion/prompt"
import { allowRequest } from "@/lib/companion/rate-limit"
import { describeState, requestSchema, type CompanionRequest } from "@/lib/companion/state"

export const maxDuration = 30

/** Any current Claude model that takes an effort level. */
const MODEL = process.env.CHAT_MODEL || "claude-sonnet-5-6"
/** Includes the model's thinking, which can't be turned off. Replies are a few sentences. */
const MAX_TOKENS = 1500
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
const toModelMessages = ({ messages, event }: CompanionRequest) => {
  const turns: Anthropic.Beta.BetaMessageParam[] = messages.flatMap((message) =>
    message.role === "assistant" && message.event
      ? [
          { role: "user" as const, content: siteEvent(message.event) },
          { role: "assistant" as const, content: message.content },
        ]
      : [{ role: message.role, content: message.content }]
  )
  if (event) turns.push({ role: "user", content: siteEvent(event) })
  // The history is cut to length, which can leave an answer without its question at the start.
  while (turns[0]?.role === "assistant") turns.shift()
  return turns
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return refuse(404)
  if (!isSameOrigin(request)) return refuse(403)

  const input = await readRequest(request)
  if (!input) return refuse(400)

  const messages = toModelMessages(input)
  if (messages.at(-1)?.role !== "user") return refuse(400)

  const ip = request.headers.get("x-real-ip") ?? "unknown"
  if (!allowRequest([`ip:${ip}`, `guest:${input.guest}`])) return refuse(429)

  try {
    const stream = new Anthropic({ timeout: 25_000, maxRetries: 1 }).beta.messages.stream(
      {
        model: MODEL,
        max_tokens: MAX_TOKENS,
        output_config: { effort: "low" },
        system: [
          { type: "text", text: persona, cache_control: { type: "ephemeral" } },
          { type: "text", text: `# Invitation state\n${describeState(input.guest, input.state)}` },
        ],
        messages,
        // If the model declines a message, another one answers it within the same call.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      },
      { signal: request.signal }
    )

    if (input.event) {
      const reply = await stream.finalMessage()
      const text = reply.content.map((block) => (block.type === "text" ? block.text : "")).join("").trim()
      const isUsable = reply.stop_reason === "end_turn" && text && !/^\W*SKIP\b/i.test(text)
      return isUsable ? new Response(text) : refuse(204)
    }

    // Waits for the first words, so a failure before them still gets a proper status.
    const words = readText(stream)
    const first = await words.next()
    if (first.done) return refuse(502)

    const encoder = new TextEncoder()
    return new Response(
      new ReadableStream<Uint8Array>({
        start: (controller) => controller.enqueue(encoder.encode(first.value)),
        async pull(controller) {
          const next = await words.next()
          if (next.done) controller.close()
          else controller.enqueue(encoder.encode(next.value))
        },
        cancel: () => stream.abort(),
      }),
      { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } }
    )
  } catch (error) {
    if (request.signal.aborted) return refuse(499)
    // Never the message itself: only what went wrong.
    if (error instanceof Anthropic.APIError) {
      console.error("companion:", error.name, error.status, error.requestID)
      return refuse(error.status === 429 ? 429 : 502)
    }
    console.error("companion:", error instanceof Error ? error.name : "unknown error")
    return refuse(502)
  }
}

async function* readText(stream: AsyncIterable<Anthropic.Beta.BetaRawMessageStreamEvent>) {
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text
  }
}
