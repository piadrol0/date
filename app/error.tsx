"use client"

import { StatusScreen } from "@/components/StatusScreen"
import { Button } from "@/components/ui/button"

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <StatusScreen
      title="صفحه باز نشد"
      description="یه چیزی درست کار نکرد. یه بار دیگه امتحان کن."
    >
      <Button
        size="lg"
        onClick={reset}
        className="mt-2"
      >
        دوباره امتحان کن
      </Button>
    </StatusScreen>
  )
}
