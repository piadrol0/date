import { Gallery } from "@/components/Gallery"

const images = [
  { src: "/1.jpg", width: 235, height: 217 },
  { src: "/2.jpg", width: 512, height: 417 },
  { src: "/3.jpg", width: 500, height: 300 },
  { src: "/6.jpg", width: 1080, height: 1080 },
  { src: "/7.jpg", width: 200, height: 150 },
  { src: "/5.webp", width: 800, height: 562 },
]

export default function PrayPage() {
  return (
    <main className="min-h-dvh">
      <Gallery images={images} />
    </main>
  )
}
