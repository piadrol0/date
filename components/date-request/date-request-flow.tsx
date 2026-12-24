"use client"

import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { AnimatePresence, motion, MotionConfig } from "motion/react"

import { Button } from "@/components/ui/button"
import { SilkBackdrop } from "@/components/SilkBackdrop"
import ClickSpark from "@/components/react-bits/ClickSpark"
import SignalOrb, { type SignalOrbProps } from "@/components/react-bits/SignalOrb"
import { cn } from "@/lib/utils"
import { InvitationStep } from "./invitation-step"
import { CalendarStep } from "./calendar-step"
import { TimeStep } from "./time-step"
import { ActivityStep } from "./activity-step"
import { AnythingElseStep } from "./anything-else-step"
import { ConfirmationStep } from "./confirmation-step"
import { activityLabels, summarize } from "./plan"
import { useGuest } from "./use-guest"

type Step =
  | "invitation"
  | "calendar"
  | "time"
  | "activity"
  | "anythingElse"
  | "confirmation"

export type OrbState = NonNullable<SignalOrbProps["state"]>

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

  // Calm and glowing, except while the answer is being sent.
  const [orbState, setOrbState] = useState<OrbState>("listening")

  const stepIndex = steps.indexOf(currentStep)
  const isDone = currentStep === "confirmation"
  // The invitation can't be reopened: opening it sends an email.
  const canGoBack = stepIndex > 1 && !isDone
  const goBack = () => setCurrentStep(steps[stepIndex - 1])

  return (
    <MotionConfig reducedMotion="user">
      <ClickSpark
        sparkColor={["#ffe2b0", "#ffa877", "#8fe6dc"]}
        shape="star"
        sparkCount={10}
        sparkRadius={46}
        sparkSize={12}
        glow={0.6}
      >
        <main className="flex min-h-dvh items-center justify-center overflow-x-clip px-3 py-4 sm:p-8">
          <SilkBackdrop />
          <div
            className={cn(
              "w-full",
              currentStep === "invitation"
                ? "max-w-4xl pb-[14svh]"
                : "max-w-xl rounded-[2.5rem] border border-white/20 bg-[#07172e]/90 px-5 pt-5 pb-8 shadow-[0_40px_100px_-20px_rgb(2_10_26/0.8)] backdrop-blur-xl sm:px-10 sm:pt-7 sm:pb-10"
            )}
          >
            {currentStep !== "invitation" && (
              <div dir="ltr" className="mb-5 flex h-10 items-center gap-3">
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
                <div
                  role="progressbar"
                  aria-label="مرحله"
                  aria-valuemin={1}
                  aria-valuemax={steps.length}
                  aria-valuenow={stepIndex + 1}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/15"
                >
                  <motion.div
                    initial={false}
                    animate={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
                    transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                    className="h-full rounded-full bg-[linear-gradient(90deg,#ffdc9c,#ff8a5c,#2fc9b8)]"
                  />
                </div>
                {guestName && (
                  <p dir="rtl" className="max-w-[55%] truncate font-semibold text-primary">
                    برای <bdi>{guestName}</bdi>
                  </p>
                )}
              </div>
            )}

            <div
              aria-hidden
              className={cn(
                "mx-auto transition-[width] duration-500",
                currentStep === "invitation" ? "mb-5 w-[clamp(7rem,23svh,12.5rem)]" : "mb-4 w-20"
              )}
            >
              <SignalOrb
                state={orbState}
                size={240}
                color="#ff6a35"
                highlight="#ffe0a0"
                intensity={1.25}
                speed={0.4}
                sensitivity={0.15}
                followPointer={false}
                className="w-full!"
              />
            </div>

          <AnimatePresence mode="wait" initial={false}>
            {/* Can't be clicked until it has faded in, so a double tap doesn't answer twice. */}
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, pointerEvents: "none" }}
              animate={{
                opacity: 1,
                transition: { duration: 0.3 },
                transitionEnd: { pointerEvents: "auto" },
              }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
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
                  summary={[
                    summarize(dateDetails),
                    dateDetails.activity && activityLabels[dateDetails.activity],
                  ]
                    .filter(Boolean)
                    .join("، ")}
                  text={dateDetails.anythingElse}
                  onTextChange={(anythingElse) => update({ anythingElse })}
                  onSubmit={() => setCurrentStep("confirmation")}
                />
              )}

              {currentStep === "confirmation" && (
                <ConfirmationStep
                  userName={personName}
                  guestName={guestName}
                  details={dateDetails}
                  onOrbChange={setOrbState}
                />
              )}
            </motion.div>
          </AnimatePresence>
          </div>
        </main>
      </ClickSpark>
    </MotionConfig>
  )
}
