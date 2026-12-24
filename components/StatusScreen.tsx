import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Flower } from "@/components/Flower"

interface StatusScreenProps {
  title?: string
  description?: string
  loading?: boolean
  children?: ReactNode
}

/** Full-page loading, error and not-found states. */
export function StatusScreen({ title, description, loading, children }: StatusScreenProps) {
  return (
    <main
      aria-busy={loading}
      className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center"
    >
      <Flower className={cn("size-32", loading && "animate-pulse")} />
      {loading && <p className="sr-only">در حال بارگذاری</p>}
      {title && <h1 className="display-fa mt-3 text-3xl leading-snug">{title}</h1>}
      {description && <p className="max-w-sm leading-7 text-foreground/85">{description}</p>}
      {children}
    </main>
  )
}
