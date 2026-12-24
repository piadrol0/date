"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"

import { InvitationStep } from "./invitation-step"
import { CalendarStep } from "./calendar-step"
import { TimeStep } from "./time-step"
import { ActivityStep } from "./activity-step"
import { AnythingElseStep } from "./anything-else-step"
import { ConfirmationStep } from "./confirmation-step"
import { getGuestName } from "./plan"

type Step =
  | "invitation"
  | "calendar"
  | "time"
  | "activity"
  | "anythingElse"
  | "confirmation"

type DateDetails = {
  date: Date | null
  time: string | null
  activity: string | null
  anythingElse: string
}

export function DateRequestFlow() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id")

  // The name sent with the confirmation email.
  const people: Record<string, string> = {
    h7k2: "Helia",
    s9p4: "Roya",
    n3x8: "Mania",
    p5v6: "Parmida",
    p1f1: "Paniz",
  }

  const personName = people[id ?? ""] || "Unknown"
  const guestName = getGuestName(id)

  const [currentStep, setCurrentStep] = useState<Step>("invitation")

  const [dateDetails, setDateDetails] = useState<DateDetails>({
    date: null,
    time: null,
    activity: null,
    anythingElse: "",
  })

  const update = (changes: Partial<DateDetails>) =>
    setDateDetails((prev) => ({ ...prev, ...changes }))

  const ticket = { guestName, details: dateDetails }

  return (
    <main>
      {currentStep === "invitation" && (
        <InvitationStep
          onAccept={() => setCurrentStep("calendar")}
          onReject={() => { }}
          date={dateDetails.date?.toString() ?? ""}
          time={dateDetails.time ?? ""}
          activity={dateDetails.activity ?? ""}
          anythingElse={dateDetails.anythingElse}
        />
      )}

      {/* No way back to the invitation from here: opening it sends an email. */}
      {currentStep === "calendar" && (
        <CalendarStep
          {...ticket}
          onSelect={(date) => {
            update({ date })
            setCurrentStep("time")
          }}
        />
      )}

      {currentStep === "time" && (
        <TimeStep
          {...ticket}
          onSelect={(time) => {
            update({ time })
            setCurrentStep("activity")
          }}
          onBack={() => setCurrentStep("calendar")}
        />
      )}

      {currentStep === "activity" && (
        <ActivityStep
          {...ticket}
          onSelect={(activity) => {
            update({ activity })
            setCurrentStep("anythingElse")
          }}
          onBack={() => setCurrentStep("time")}
        />
      )}

      {currentStep === "anythingElse" && (
        <AnythingElseStep
          {...ticket}
          text={dateDetails.anythingElse}
          onTextChange={(anythingElse) => update({ anythingElse })}
          onSubmit={() => setCurrentStep("confirmation")}
          onBack={() => setCurrentStep("activity")}
        />
      )}

      {currentStep === "confirmation" && (
        <ConfirmationStep userName={personName} guestName={guestName} details={dateDetails} />
      )}
    </main>
  )
}
