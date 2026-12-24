"use client"

import { useEffect, useRef, type ReactNode } from "react"

interface QuestionProps {
  title: string
  description?: ReactNode
  children: ReactNode
}

/** One Persian question and its answers. */
export function Question({ title, description, children }: QuestionProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div dir="rtl" className="text-center">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="display-fa text-[1.75rem] leading-[1.4] outline-none sm:text-4xl sm:leading-[1.4]"
      >
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-base leading-7 sm:text-lg text-pretty text-muted-foreground">{description}</p>
      )}
      <div className="mt-7">{children}</div>
    </div>
  )
}
