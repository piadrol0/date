import Image from "next/image"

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
    <main className="mx-auto max-w-6xl gap-4 px-4 py-8 sm:columns-2 sm:py-12 lg:columns-3">
      {images.map((image, i) => (
        <Image
          key={image.src}
          {...image}
          alt={`تصویر ${i + 1}`}
          className="mb-4 h-auto w-full break-inside-avoid rounded-xl"
        />
      ))}
    </main>
  )
}
