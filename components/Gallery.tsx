"use client"

import Image from "next/image"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface GalleryProps {
  images: { src: string; width: number; height: number }[]
}

/** A masonry wall of images that open full size. */
export function Gallery({ images }: GalleryProps) {
  return (
    <div className="mx-auto max-w-6xl gap-4 px-4 py-6 sm:columns-2 sm:py-12 lg:columns-3">
      {images.map((image, i) => (
        <Dialog key={image.src}>
          <DialogTrigger className="mb-4 block w-full break-inside-avoid overflow-hidden rounded-3xl bg-border outline-none focus-visible:ring-3 focus-visible:ring-ring">
            <Image
              {...image}
              alt={`تصویر ${i + 1}`}
              className="h-auto w-full transition-transform duration-500 hover:scale-[1.03]"
            />
          </DialogTrigger>
          <DialogContent
            aria-describedby={undefined}
            className="w-auto max-w-[calc(100%-2rem)] rounded-3xl border-0 p-3 sm:max-w-4xl [&>[data-slot=dialog-close]]:top-5 [&>[data-slot=dialog-close]]:right-5 [&>[data-slot=dialog-close]]:rounded-full [&>[data-slot=dialog-close]]:bg-[#07172e] [&>[data-slot=dialog-close]]:p-2.5 [&>[data-slot=dialog-close]]:opacity-100"
          >
            <DialogTitle className="sr-only">تصویر {i + 1}</DialogTitle>
            <Image
              {...image}
              alt={`تصویر ${i + 1}`}
              className="max-h-[85dvh] w-auto min-w-[min(80vw,24rem)] rounded-2xl object-contain"
            />
          </DialogContent>
        </Dialog>
      ))}
    </div>
  )
}
