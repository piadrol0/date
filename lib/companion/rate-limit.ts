/*
 * Counts requests in this instance's memory. Vercel may run several instances and restarts them,
 * so this slows abuse down but doesn't stop it: the API key's own spend limit does that.
 */

const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE
const PER_MINUTE = 8
const PER_DAY = 60
const MAX_KEYS = 5000

const requests = new Map<string, number[]>()

/** Counts one request against every key, unless one of them is over a limit. Returns whether it may go on. */
export const allowRequest = (keys: string[], now = Date.now()) => {
  const recent = keys.map((key) => (requests.get(key) ?? []).filter((time) => now - time < DAY))
  const isOver = recent.some(
    (times) => times.length >= PER_DAY || times.filter((time) => now - time < MINUTE).length >= PER_MINUTE
  )
  if (isOver) return false

  keys.forEach((key, i) => {
    // Set again, so the keys stay in the order they were last used.
    requests.delete(key)
    requests.set(key, [...recent[i], now])
  })
  while (requests.size > MAX_KEYS) requests.delete(requests.keys().next().value!)
  return true
}
