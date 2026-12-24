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

/** The guest's name for on-screen text, or null when the link has no known id. */
export const getGuestName = (id: string | null) => people[id ?? ""] ?? null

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
