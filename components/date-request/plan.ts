import { gregorianToJalali } from "@/lib/utils"

/* Display helpers shared by the steps. Nothing here is sent anywhere. */

const people: Record<string, string> = {
  h7k2: "Helia",
  s9p4: "Roya",
  n3x8: "Mania",
  p5v6: "Parmida",
  p1f1: "Paniz",
  n2l1: "Nazanin",
  m8m8: "Maya",
  m3e2: "Maede",
  b1b2: "Melina",
  emc2: "Atena",
  a2f8: "Asal",
  e2r3: "Nahal",
  a1a2: "Anita",
}

export const guestIds = Object.keys(people)

/**
 * The guest id in the link. Forgives capitals, stray spaces or slashes, and
 * links like `?ID=h7k2` or `?h7k2`. An unknown id is returned as it was written.
 */
export const getGuestId = (params: { entries(): Iterable<[string, string]> }) => {
  let written: string | null = null
  for (const [key, value] of params.entries()) {
    const isId = key.trim().toLowerCase() === "id"
    const id = (isId ? value : key).toLowerCase().replace(/[^a-z0-9]/g, "")
    if ((isId || !value) && Object.hasOwn(people, id)) return id
    if (isId) written ??= value
  }
  return written
}

/** The guest's name for on-screen text, or null when the link has no known id. */
export const getGuestName = (id: string | null) => (id && Object.hasOwn(people, id) ? people[id] : null)

/** A name written in the link itself, like `?name=Sara`. Letters only, kept short. */
export const getWrittenName = (params: { entries(): Iterable<[string, string]> }) => {
  for (const [key, value] of params.entries()) {
    if (key.trim().toLowerCase() !== "name") continue
    const name = value
      .replace(/[^\p{L}\p{M}\u200c' -]/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 24)
      .trim()
    if (name) return name.charAt(0).toUpperCase() + name.slice(1)
  }
  return null
}

const months = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
]

const weekdays = [
  "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه", "شنبه",
]

export const toPersianDigits = (value: string | number) =>
  String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])

export const describeDate = (date: Date) => {
  const [, month, day] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  )
  return {
    weekday: weekdays[date.getDay()],
    day: toPersianDigits(day),
    month: months[month - 1],
  }
}

/** The current wall-clock time in Tehran. */
export const tehranNow = () =>
  new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tehran" }))

export const activityLabels: Record<string, string> = {
  restaurant: "رستوران",
  cafe: "کافه",
  park: "فضای باز",
  museum: "گالری",
  cat: "موزه گربه",
  movie: "سینما",
  bowling: "بیلیارد",
}

/** The place we have in mind for an activity at the chosen hour. */
export const getPlace = (activity: string, time: string | null) => {
  const hour = time ? parseInt(time) : tehranNow().getHours()
  const isNight = hour >= 18
  const isMorning = hour < 12

  switch (activity) {
    case "restaurant":
      return isNight ? "شام نیاوران" : "ناهار قیطریه"
    case "cafe":
      return isMorning ? "ویونا اندرزگو" : "ربلان قیطریه"
    case "park":
      return isNight ? "پارک قیطریه" : "بوستان نیاوران"
    case "movie":
      return isNight ? "کوروش" : "ملت"
    case "museum":
      return "گالری دستان"
    case "bowling":
      return "بام ولنجک"
    default:
      return null
  }
}

export type PlanDetails = {
  date: Date | null
  time: string | null
  activity: string | null
}

/** What has been picked so far, e.g. «دوشنبه ۷ دی، ساعت ۲۱:۰۰». */
export const summarize = ({ date, time }: PlanDetails) => {
  const parts: string[] = []
  if (date) {
    const { weekday, day, month } = describeDate(date)
    parts.push(`${weekday} ${day} ${month}`)
  }
  if (time) parts.push(`ساعت ${toPersianDigits(time)}`)
  return parts.join("، ")
}
