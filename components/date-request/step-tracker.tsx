import { CalendarDays, Check, Clock, MessageCircleHeart, Sparkles, Ticket } from "lucide-react"
import { cn } from "@/lib/utils"

const icons = [CalendarDays, Clock, Sparkles, MessageCircleHeart, Ticket]

/** Where we are: day, hour, activity, message, ticket. Finished steps get a tick. */
export function StepTracker({ current }: { current: number }) {
  return (
    <div
      dir="rtl"
      role="progressbar"
      aria-label="مرحله"
      aria-valuemin={1}
      aria-valuemax={icons.length}
      aria-valuenow={current + 1}
      className="flex flex-1 items-center"
    >
      {icons.map((StepIcon, i) => {
        const isDone = i < current
        const Icon = isDone ? Check : StepIcon
        return (
          <div key={i} className={cn("flex items-center", i > 0 && "flex-1")}>
            {i > 0 && (
              <span className="mx-1.5 h-0.5 flex-1 overflow-hidden rounded-full bg-border sm:mx-2">
                <span
                  className={cn(
                    "block h-full origin-right bg-primary transition-transform duration-500",
                    i > current && "scale-x-0"
                  )}
                />
              </span>
            )}
            <span
              className={cn(
                "grid size-8 place-items-center rounded-full border transition-colors duration-500",
                i > current
                  ? "bg-white text-muted-foreground"
                  : isDone
                    ? "border-transparent bg-secondary text-primary"
                    : "border-primary bg-primary text-white shadow-[0_8px_16px_-6px_rgb(200_30_110/0.7)]"
              )}
            >
              <Icon className="size-4" />
            </span>
          </div>
        )
      })}
    </div>
  )
}
