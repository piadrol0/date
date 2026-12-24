"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import BorderGlow from "@/components/BorderGlow"
import GlareHover from "@/components/GlareHoverProps"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"
import { AnimatedWords } from "./animated-words"
import { activityLabels, describeDate, toPersianDigits } from "./plan"

export type TicketDetails = {
  date: Date | null
  time: string | null
  activity: string | null
}

type Field = keyof TicketDetails

interface TicketProps {
  title: string
  description?: ReactNode
  guestName: string | null
  details: TicketDetails
  /** The stub field this step fills in. */
  current?: Field
  torn?: boolean
  onBack?: () => void
  children: ReactNode
}

export function Ticket({
  title,
  description,
  guestName,
  details,
  current,
  torn,
  onBack,
  children,
}: TicketProps) {
  const reducedMotion = useReducedMotion()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Each step replaces the last one, so start it from the top.
  useEffect(() => {
    window.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  const date = details.date ? describeDate(details.date) : null

  const fields: { key: Field; label: string; value: string | null; note?: string }[] = [
    {
      key: "date",
      label: "روز",
      value: date && `${date.day} ${date.month}`,
      note: date?.weekday,
    },
    { key: "time", label: "ساعت", value: details.time && toPersianDigits(details.time) },
    {
      key: "activity",
      label: "برنامه",
      value: details.activity && (activityLabels[details.activity] ?? details.activity),
    },
  ]

  return (
    <div className="flex min-h-dvh items-center justify-center overflow-x-clip px-4 py-6 sm:py-10">
      <BorderGlow
        // Keep only the outer glow: the mesh layer would show through the ticket's
        // notches. The inner wrapper scrolls by default, which would crop the stub.
        className="w-full max-w-md border-transparent! shadow-[0_24px_40px_rgb(43_2_14/0.45)]! md:max-w-4xl [&>div:first-child]:hidden [&>div:last-child]:overflow-visible"
        backgroundColor="transparent"
        borderRadius={22}
        glowColor="345 100 78"
        colors={["#ff5d78", "#c8da92", "#ffb3c1"]}
        glowRadius={44}
        glowIntensity={1.6}
        fillOpacity={0}
        animated={!reducedMotion}
      >
        <div
          className={cn(
            "ticket flex w-full flex-col md:flex-row-reverse",
            torn && "ticket-torn"
          )}
        >
          <aside
            aria-label="بلیت قرار"
            className="ticket-stub flex flex-col gap-3 bg-accent px-6 py-5 text-accent-foreground md:w-64 md:shrink-0 md:gap-8 md:px-8 md:py-10"
          >
            <p className="font-display text-xl md:text-2xl">
              {guestName ? (
                <>
                  بلیت <bdi>{guestName}</bdi>
                </>
              ) : (
                "بلیت قرار"
              )}
            </p>

            <dl className="grid grid-cols-3 gap-3 md:grid-cols-1 md:gap-7">
              {fields.map(({ key, label, value, note }) => (
                <div key={key} aria-current={current === key ? "step" : undefined}>
                  <dt
                    className={cn(
                      "text-sm",
                      current === key ? "font-bold" : "text-accent-foreground/75"
                    )}
                  >
                    {label}
                  </dt>
                  <dd className="mt-1 min-h-8 font-display text-xl leading-8 md:min-h-10 md:text-3xl md:leading-10">
                    {value ? (
                      <span key={value} className="stamp block">
                        {value}
                        {note && (
                          <span className="block font-sans text-sm leading-5 font-medium">
                            {note}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "block h-7 border-b-2 md:h-9",
                          current === key
                            ? "border-accent-foreground"
                            : "border-dashed border-accent-foreground/35"
                        )}
                      >
                        <span className="sr-only">هنوز انتخاب نشده</span>
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>

          <section className="ticket-main min-w-0 flex-1 bg-card px-5 pt-8 pb-6 text-card-foreground sm:px-8 md:p-10">
            {onBack && (
              <Button
                variant="ghost"
                onClick={onBack}
                className="-ms-3 mb-2 h-11 text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
              >
                <ArrowRight />
                برگشت
              </Button>
            )}
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-3xl leading-tight text-balance outline-none md:text-4xl"
            >
              <AnimatedWords text={title} />
            </h1>
            {description && (
              <p className="mt-2 leading-7 text-pretty text-muted-foreground">{description}</p>
            )}
            <div className="mt-6">{children}</div>
          </section>
        </div>
      </BorderGlow>
    </div>
  )
}

interface OptionProps {
  name: string
  value: string
  checked: boolean
  disabled?: boolean
  onSelect: () => void
  className?: string
  children: ReactNode
}

/** A radio button drawn as a tappable tile. */
export function Option({
  name,
  value,
  checked,
  disabled,
  onSelect,
  className,
  children,
}: OptionProps) {
  return (
    <GlareHover
      width="100%"
      height="100%"
      background="transparent"
      borderRadius="12px"
      glareColor={checked ? "#ffffff" : "#ff5d78"}
      glareOpacity={disabled ? 0 : 0.35}
      transitionDuration={800}
      style={{ borderWidth: 0, cursor: disabled ? "default" : "pointer" }}
      className="has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-card"
    >
      <label
        className={cn(
          "flex h-full min-h-12 w-full rounded-xl border-2 border-border p-3 transition-colors",
          checked && "border-primary bg-primary text-primary-foreground",
          !checked && !disabled && "hover:border-primary hover:bg-secondary",
          disabled && "border-dashed text-muted-foreground line-through opacity-60",
          className
        )}
      >
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={onSelect}
          className="sr-only"
        />
        {children}
      </label>
    </GlareHover>
  )
}
