"use client"

import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { AnimatePresence, MotionConfig } from "motion/react"

import { Button } from "@/components/ui/button"
import { GradientBlob } from "@/components/GradientBlob"
import SignalOrb from "@/components/react-bits/SignalOrb"
import { cn } from "@/lib/utils"
import { InvitationStep } from "./invitation-step"
import { CalendarStep } from "./calendar-step"
import { TimeStep } from "./time-step"
import { ActivityStep } from "./activity-step"
import { AnythingElseStep } from "./anything-else-step"
import { ConfirmationStep } from "./confirmation-step"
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

export function DateRequestFlow() {
  const { name: guestName } = useGuest()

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

  const stepIndex = steps.indexOf(currentStep)
  const isDone = currentStep === "confirmation"
  // The invitation can't be reopened: opening it sends an email.
  const canGoBack = stepIndex > 1 && !isDone
  const goBack = () => setCurrentStep(steps[stepIndex - 1])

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

            <div
              aria-hidden
              className={cn("mx-auto mb-3", currentStep === "invitation" ? "w-36" : "w-20")}
            >
              <SignalOrb
                state="listening"
                shape="heart"
                size={144}
                color="#ff4f98"
                highlight="#ffd9ea"
                intensity={1.8}
                speed={0.7}
                sensitivity={0.3}
                followPointer={false}
                className="w-full! motion-safe:animate-float"
              />
            </div>

          <AnimatePresence mode="wait" initial={false}>
            <StepFrame key={currentStep}>
              {currentStep === "invitation" && (
                <InvitationStep onAccept={() => setCurrentStep("calendar")} />
              )}

              {currentStep === "calendar" && (
                <CalendarStep
                  date={dateDetails.date}
                  onSelect={(date) => {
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
                    update({ time })
                    setCurrentStep("activity")
                  }}
                  onBack={goBack}
                />
              )}

              {currentStep === "activity" && (
                <ActivityStep
                  activity={dateDetails.activity}
                  onSelect={(activity) => {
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
