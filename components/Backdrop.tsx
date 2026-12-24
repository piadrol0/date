"use client"

import { useEffect, useState } from "react"
import Grainient from "@/components/Grainient"
import SideRays from "@/components/SideRays"

/**
 * One shared backdrop for every step. The CSS gradient underneath is always
 * there, so nothing has to wait for WebGL, and it is all that people with
 * reduced motion or without WebGL2 get.
 */
export function Backdrop() {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Don't force this test context to be lost: that stalls the GPU process.
    if (!document.createElement("canvas").getContext("webgl2")) return
    setAnimated(true)
  }, [])

  return (
    <div aria-hidden className="backdrop pointer-events-none fixed inset-0 -z-10">
      {animated && (
        <>
        <Grainient
          className="backdrop-shader"
          color1="#d11a4a"
          color2="#8a0f38"
          color3="#4a0628"
          timeSpeed={0.15}
          warpFrequency={3}
          warpAmplitude={40}
          blendSoftness={0.4}
          rotationAmount={200}
          grainAmount={0.05}
          contrast={1.1}
        />
        <div className="backdrop-shader absolute inset-0">
          <SideRays
            speed={2}
            rayColor1="#ffb3c1"
            rayColor2="#c8da92"
            intensity={2}
            spread={2}
            origin="top-left"
            tilt={-10}
            saturation={1.3}
            blend={0.7}
            falloff={1.7}
            opacity={0.7}
          />
        </div>
        </>
      )}
    </div>
  )
}
