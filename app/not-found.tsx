import Link from "next/link"
import { StatusScreen } from "@/components/StatusScreen"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <StatusScreen
      title="این صفحه وجود نداره"
      description="احتمالاً آدرس اشتباهه. لینکی که برات فرستاده شده رو دوباره باز کن."
    >
      <Button asChild size="lg" className="mt-2">
        <Link href="/">برو به دعوت‌نامه</Link>
      </Button>
    </StatusScreen>
  )
}
