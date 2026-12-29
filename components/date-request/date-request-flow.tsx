"use client"

import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { AnimatePresence, MotionConfig } from "motion/react"

import { Button } from "@/components/ui/button"
import { GradientBlob } from "@/components/GradientBlob"
import { Companion } from "@/components/companion/companion"
import { Orb } from "@/components/companion/orb"
import type { CompanionState } from "@/lib/companion/state"
import { cn } from "@/lib/utils"
import { InvitationStep } from "./invitation-step"
import { CalendarStep } from "./calendar-step"
import { TimeStep } from "./time-step"
import { ActivityStep } from "./activity-step"
import { AnythingElseStep } from "./anything-else-step"
import { ConfirmationStep, type SendStatus } from "./confirmation-step"
import { getGuestName } from "./plan"
import { useGuest } from "./use-guest"
import { StepFrame } from "./step-frame"
import { StepTracker } from "./step-tracker"
import { FloatingHearts } from "./floating-hearts"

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

const steps: Step[] = [
  "invitation",
  "calendar",
  "time",
  "activity",
  "anythingElse",
  "confirmation",
]

/** What the guest did along the way. Only the companion hears about it. */
type Traces = Pick<CompanionState, "surprise" | "dodges" | "changed" | "torn">

/** yyyy-mm-dd, as the guest sees the date. */
const toDayString = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-")

export function DateRequestFlow({ hasCompanion = false }: { hasCompanion?: boolean }) {
  const { id: guestId, name: guestName } = useGuest()

  // The name sent with the confirmation email.
  const personName = guestName ?? "Unknown"

  const [currentStep, setCurrentStep] = useState<Step>("invitation")

  const [dateDetails, setDateDetails] = useState<DateDetails>({
    date: null,
    time: null,
    activity: null,
    anythingElse: "",
  })

  const update = (changes: Partial<DateDetails>) =>
    setDateDetails((prev) => ({ ...prev, ...changes }))

  const [traces, setTraces] = useState<Traces>({ surprise: false, dodges: 0, changed: [], torn: false })
  const [sending, setSending] = useState<SendStatus | null>(null)

  const trace = (changes: Partial<Traces>) => setTraces((prev) => ({ ...prev, ...changes }))

  /** Remembers which answer was replaced by a different one. */
  const traceChange = (key: Traces["changed"][number], before: string | null, after: string) => {
    if (before === null || before === after || traces.changed.includes(key)) return
    trace({ changed: [...traces.changed, key] })
  }

  const stepIndex = steps.indexOf(currentStep)
  const isDone = currentStep === "confirmation"
  // The invitation can't be reopened: opening it sends an email.
  const canGoBack = stepIndex > 1 && !isDone
  const goBack = () => setCurrentStep(steps[stepIndex - 1])

  // It keeps to the guests on the list, and stays out of the way of the first question.
  const companionGuest = hasCompanion && currentStep !== "invitation" && getGuestName(guestId) ? guestId : null

  return (
    <MotionConfig reducedMotion="user">
        <main className="relative isolate flex min-h-dvh flex-col items-center overflow-clip px-3 py-4 sm:p-8">
          <GradientBlob />
          <div aria-hidden className="grid-lines fixed inset-0 -z-1" />
          <AnimatePresence>{currentStep === "invitation" && <FloatingHearts />}</AnimatePresence>
          <div
            className={cn(
              "my-auto w-full max-w-lg rounded-[1.25rem] border border-white/70 bg-card px-5 pb-6 shadow-[0_1px_2px_rgb(120_20_70/0.05),0_30px_60px_-20px_rgb(110_10_60/0.4)] sm:px-8 sm:pb-8",
              currentStep === "invitation" ? "pt-6" : "pt-4 sm:pt-6"
            )}
          >
            {currentStep !== "invitation" && (
              <div dir="ltr" className="mb-3 flex h-10 items-center gap-3">
                {canGoBack && (
                  <Button
                    variant="soft"
                    size="icon"
                    onClick={goBack}
                    aria-label="برگشت"
                    className="size-10"
                  >
                    <ArrowLeft />
                  </Button>
                )}
                <StepTracker current={stepIndex - 1} />
              </div>
            )}

            {companionGuest ? (
              // The note is private, so it isn't among these.
              <Companion
                guest={companionGuest}
                state={{
                  ...traces,
                  step: currentStep,
                  date: dateDetails.date && toDayString(dateDetails.date),
                  time: dateDetails.time as CompanionState["time"],
                  activity: dateDetails.activity as CompanionState["activity"],
                  sending,
                }}
              />
            ) : (
              <div
                aria-hidden
                className={cn("mx-auto mb-3", currentStep === "invitation" ? "w-36" : "w-20")}
              >
                <Orb size={144} className="w-full! motion-safe:animate-float" />
              </div>
            )}

          <AnimatePresence mode="wait" initial={false}>
            <StepFrame key={currentStep}>
              {currentStep === "invitation" && (
                <InvitationStep
                  onAccept={(dodges) => {
                    trace({ dodges })
                    setCurrentStep("calendar")
                  }}
                />
              )}

              {currentStep === "calendar" && (
                <CalendarStep
                  date={dateDetails.date}
                  onSelect={(date) => {
                    traceChange("date", dateDetails.date && toDayString(dateDetails.date), toDayString(date))
                    update({ date })
                    setCurrentStep("time")
                  }}
                />
              )}

              {currentStep === "time" && (
                <TimeStep
                  date={dateDetails.date}
                  time={dateDetails.time}
                  onSelect={(time) => {
                    traceChange("time", dateDetails.time, time)
                    update({ time })
                    setCurrentStep("activity")
                  }}
                  onBack={goBack}
                />
              )}

              {currentStep === "activity" && (
                <ActivityStep
                  activity={dateDetails.activity}
                  onSelect={(activity, isSurprise) => {
                    traceChange("activity", dateDetails.activity, activity)
                    trace({ surprise: isSurprise })
                    update({ activity })
                    setCurrentStep("anythingElse")
                  }}
                />
              )}

              {currentStep === "anythingElse" && (
                <AnythingElseStep
                  details={dateDetails}
                  text={dateDetails.anythingElse}
                  onTextChange={(anythingElse) => update({ anythingElse })}
                  onSubmit={() => setCurrentStep("confirmation")}
                />
              )}

              {currentStep === "confirmation" && (
                <ConfirmationStep
                  userName={personName}
                  details={dateDetails}
                  onStatusChange={setSending}
                  onTear={() => trace({ torn: true })}
                />
              )}
            </StepFrame>
          </AnimatePresence>
          </div>

          {/* On the invitation only, like the guest's name. */}
          {currentStep === "invitation" && (
            <footer dir="ltr" className="pt-4 text-center text-xs leading-5 text-balance sm:text-sm">
              Exclusively designed and developed for you by{" "}
              <a
                href="https://ravand.dev"
                target="_blank"
                rel="noreferrer"
                className="font-bold underline decoration-primary decoration-2 underline-offset-4"
              >
                ravand.dev/Arya
              </a>
              {guestName && (
                <>
                  {" "}
                  for <bdi className="font-bold">{guestName}</bdi>
                </>
              )}
            </footer>
          )}
        </main>
    </MotionConfig>
  )
}
