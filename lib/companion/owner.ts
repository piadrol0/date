import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

/*
 * Recognises Arya. Server only: it reads TAPESH_OWNER_CODE.
 * The right code gets a signed cookie for one invitation, and only that cookie makes someone the
 * owner. Nothing in the request body can, and page scripts can neither read nor make the cookie.
 */

/** A shorter code could be guessed, so it is ignored. */
const MIN_CODE_CHARS = 8
const SESSION_MS = 12 * 60 * 60 * 1000

/** Persian and Arabic digits count as the same digits, whichever keyboard is on. */
const normalize = (text: string) =>
  text.trim().replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 0xf))

const getCode = () => {
  const code = normalize(process.env.TAPESH_OWNER_CODE ?? "")
  return code.length >= MIN_CODE_CHARS ? code : null
}

const hash = (text: string) => createHash("sha256").update(text).digest()

/** Takes the same time wherever the two differ. Hashing first hides their lengths too. */
const isSame = (a: string, b: string) => timingSafeEqual(hash(a), hash(b))

export const isOwnerCode = (text: string) => {
  const code = getCode()
  return code !== null && isSame(normalize(text), code)
}

/**
 * The API key is part of the signing key, so a cookie can't be used to work out the code.
 * Changing either of them ends every session.
 */
const sign = (guest: string, expires: string, code: string) =>
  createHmac("sha256", `${process.env.GROQ_API_KEY}\n${code}`).update(`tapesh-owner\n${guest}\n${expires}`).digest("base64url")

const cookieName = (guest: string) => `tapesh_${guest}`

export const startOwnerSession = async (guest: string) => {
  const code = getCode()
  if (!code) return
  const expires = String(Date.now() + SESSION_MS)
  // Without a maxAge the browser also drops it when it closes.
  ;(await cookies()).set(cookieName(guest), `${expires}.${sign(guest, expires, code)}`, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/api/chat",
  })
}

export const isOwnerSession = async (guest: string) => {
  const code = getCode()
  const [expires, signature] = (await cookies()).get(cookieName(guest))?.value.split(".") ?? []
  if (!code || !expires || !signature) return false
  return isSame(signature, sign(guest, expires, code)) && Number(expires) > Date.now()
}
