import SignalOrb, { type SignalOrbProps } from "@/components/react-bits/SignalOrb"

/** The Signal Orb in the invitation's pink. Idle unless told otherwise. */
export function Orb(props: Pick<SignalOrbProps, "state" | "size" | "onClick" | "ariaLabel" | "className">) {
  return <SignalOrb state="idle" color="#f0207c" highlight="#ffb3d6" intensity={1.2} followPointer={false} {...props} />
}
