import { guestIds } from "@/components/date-request/plan"

// A short link for every guest, e.g. /h7k2. Anything else is a 404.
export const dynamicParams = false
export const generateStaticParams = () => guestIds.map((guest) => ({ guest }))

export { default } from "../page"
