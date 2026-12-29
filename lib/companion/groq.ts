/*
 * A small client for the one Groq call Tapesh makes. Server only: it reads GROQ_API_KEY.
 * Every request carries the whole conversation, and Groq keeps none of it for the next one.
 */

const API = "https://api.groq.com/openai/v1/chat/completions"
/** Any Groq model that can answer without thinking first ("none" below). */
const MODEL = process.env.CHAT_MODEL || "qwen/qwen3.8-27b"
/** Replies are a few sentences. Groq counts this against the tokens per minute, used or not. */
const MAX_TOKENS = 600
const TIMEOUT_MS = 25_000
const RETRY_DELAY_MS = 500
/** The longest a guest is kept waiting for a rate limit to pass. */
const MAX_RETRY_DELAY_MS = 3000

export type Turn = { role: "user" | "assistant"; content: string }

type Chunk = {
  choices?: { delta?: { content?: string | null; refusal?: string | null }; finish_reason?: string | null }[]
  /** Groq can still fail after the answer has started, and says so in one of these. */
  error?: { code?: string; type?: string }
  x_groq?: { error?: string | null }
}

/** Carries a status and a short code. Never Groq's message, the conversation or the key. */
export class GroqError extends Error {
  constructor(
    readonly status: number,
    readonly code: string
  ) {
    super(`${status} ${code}`)
    this.name = "GroqError"
  }
}

const toError = async (response: Response) => {
  const body = await response.json().catch(() => null)
  return new GroqError(response.status, body?.error?.code ?? body?.error?.type ?? "unknown")
}

/** How long to wait before a second try, or null when there is no point in one. */
const getRetryDelay = ({ status, headers }: Response) => {
  if (status >= 500) return RETRY_DELAY_MS
  const seconds = Number(headers.get("retry-after") ?? NaN)
  return status === 429 && seconds * 1000 <= MAX_RETRY_DELAY_MS ? seconds * 1000 : null
}

const request = async (system: string, turns: Turn[], signal: AbortSignal) => {
  const send = () =>
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: system }, ...turns],
        stream: true,
        max_completion_tokens: MAX_TOKENS,
        // The settings Qwen recommends for conversation.
        reasoning_effort: "none",
        temperature: 0.7,
        top_p: 0.8,
      }),
      signal,
      cache: "no-store",
    })

  let response = await send()
  const delay = getRetryDelay(response)
  if (delay !== null) {
    await response.body?.cancel()
    await new Promise((resolve) => setTimeout(resolve, delay))
    response = await send()
  }
  if (!response.ok || !response.body) throw await toError(response)
  return response.body
}

async function* readChunks(body: ReadableStream<Uint8Array>): AsyncGenerator<Chunk> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let rest = ""
  try {
    while (true) {
      const { done, value } = await reader.read()
      rest += done ? decoder.decode() + "\n" : decoder.decode(value, { stream: true })
      const lines = rest.split("\n")
      rest = lines.pop() ?? ""
      for (const line of lines) {
        if (!line.startsWith("data:")) continue
        const data = line.slice(5).trim()
        if (data === "[DONE]") return
        yield JSON.parse(data)
      }
      if (done) return
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
}

/**
 * Streams the answer's words and returns whether it was finished rather than cut to length.
 * Throws when the model declines, or stops for any other reason.
 */
export async function* streamReply(system: string, turns: Turn[], signal: AbortSignal): AsyncGenerator<string, boolean> {
  const body = await request(system, turns, AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]))
  let finishReason: string | undefined

  for await (const { choices, error, x_groq } of readChunks(body)) {
    if (error || x_groq?.error) throw new GroqError(200, error?.code ?? error?.type ?? "stream_error")
    const choice = choices?.[0]
    if (choice?.delta?.refusal) throw new GroqError(200, "refusal")
    if (choice?.delta?.content) yield choice.delta.content
    finishReason = choice?.finish_reason ?? finishReason
  }

  if (finishReason !== "stop" && finishReason !== "length") throw new GroqError(200, finishReason ?? "incomplete")
  return finishReason === "stop"
}
