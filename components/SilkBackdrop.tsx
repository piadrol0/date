"use client"

import dynamic from "next/dynamic"

const Silk = dynamic(() => import("@/components/react-bits/Silk"), { ssr: false })

/**
 * Satin behind every step. The silk is one colour, so a gradient on top tints
 * its folds from teal to indigo, and a second lifts the black to navy.
 */
export function SilkBackdrop() {
  return (
    <div aria-hidden className="fixed inset-0 -z-1 isolate overflow-hidden">
      <Silk
        color="#2a8fd6"
        sheenColor="#c8fff4"
        speed={3}
        scale={0.9}
        noiseIntensity={0.6}
        dpr={1}
        className="!absolute inset-0"
      />
      <div className="absolute inset-0 bg-[linear-gradient(125deg,#19cfb4,#1f8fff_45%,#4a55ff)] mix-blend-color" />
      <div className="absolute inset-0 bg-[linear-gradient(125deg,#06303d,#08213f_50%,#10174a)] mix-blend-lighten" />
      {/* Quiet in the middle, where the words are; the colour stays at the edges. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_50%,rgb(5_18_38/0.92)_30%,rgb(5_18_38/0)_100%)]" />
    </div>
  )
}
