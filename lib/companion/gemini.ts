/*
 * A small client for the one Gemini call Tapesh makes. Server only: it reads GEMINI_API_KEY.
 * It uses generateContent, which keeps nothing between requests; the newer Interactions API
 * stores conversations unless told otherwise.
 */

const API = "https://generativelanguage.googleapis.com/v1beta/models"
/** Any Gemini model that generates text and takes the "low" thinking level. */
const MODEL = process.env.CHAT_MODEL || "gemini-helium"
/** Includes the model's thinking. Replies are a few sentences. */
const MAX_TOKENS = 1500
const TIMEOUT_MS = 25_000
const RETRY_DELAY_MS = 500

export type Turn = { role: "user" | "model"; text: string }

type Chunk = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]
  promptFeedback?: { blockReason?: string }
}

/** Carries a status and a short code. Never the conversation or the key. */
export class GeminiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string
  ) {
    super(`${status} ${code}`)
    this.name = "GeminiError"
  }
}

const toError = async (response: Response) => {
  const body = await response.json().catch(() => null)
  const reason = body?.error?.details?.find((detail: { reason?: string }) => detail.reason)?.reason
  return new GeminiError(response.status, reason ?? body?.error?.status ?? "UNKNOWN")
}

/** Google asks for the turns to alternate, so neighbours of the same role become one turn. */
const toContents = (turns: Turn[]) => {
  const contents: { role: Turn["role"]; parts: { text: string }[] }[] = []
  for (const { role, text } of turns) {
    const last = contents.at(-1)
    if (last?.role === role) last.parts.push({ text })
    else contents.push({ role, parts: [{ text }] })
  }
  return contents
}

const request = async (system: string[], turns: Turn[], signal: AbortSignal) => {
  const send = () =>
    fetch(`${API}/${encodeURIComponent(MODEL)}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
      body: JSON.stringify({
        systemInstruction: { parts: system.map((text) => ({ text })) },
        contents: toContents(turns),
        generationConfig: { maxOutputTokens: MAX_TOKENS, thinkingConfig: { thinkingLevel: "low" } },
      }),
      signal,
      cache: "no-store",
    })

  let response = await send()
  // Google's own hiccups are worth one more try.
  if (response.status >= 500) {
    await response.body?.cancel()
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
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
      for (const line of lines) if (line.startsWith("data:")) yield JSON.parse(line.slice(5))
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
export async function* streamReply(system: string[], turns: Turn[], signal: AbortSignal): AsyncGenerator<string, boolean> {
  const body = await request(system, turns, AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]))
  let finishReason: string | undefined

  for await (const { candidates, promptFeedback } of readChunks(body)) {
    if (promptFeedback?.blockReason) throw new GeminiError(200, promptFeedback.blockReason)
    const candidate = candidates?.[0]
    for (const part of candidate?.content?.parts ?? []) if (part.text && !part.thought) yield part.text
    finishReason = candidate?.finishReason ?? finishReason
  }

  if (finishReason !== "STOP" && finishReason !== "MAX_TOKENS") {
    throw new GeminiError(200, finishReason ?? "INCOMPLETE")
  }
  return finishReason === "STOP"
}
