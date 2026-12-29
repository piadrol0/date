import { Suspense } from "react"
import { DateRequestFlow } from "@/components/date-request/date-request-flow"
import { StatusScreen } from "@/components/StatusScreen"

export default function Page() {
  return (
    <Suspense fallback={<StatusScreen loading />}>
      {/* Read when the site is built, so a new key needs a new deployment. */}
      <DateRequestFlow hasCompanion={!!process.env.ANTHROPIC_API_KEY} />
    </Suspense>
  )
}
