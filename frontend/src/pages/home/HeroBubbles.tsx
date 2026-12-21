import { motion, useReducedMotion } from "motion/react"

const bubbles = [
  { size: 32, left: "8%", top: "85%", drift: 12, rise: 65, duration: 3.2, delay: 0 },
  { size: 52, left: "38%", top: "95%", drift: -25, rise: 105, duration: 3.6, delay: 0.4 },
  { size: 105, left: "78%", top: "80%", drift: -30, rise: 130, duration: 4.2, delay: 0 },
  { size: 29, left: "83%", top: "55%", drift: 24, rise: 80, duration: 3.2, delay: 0.8 },
  { size: 73, left: "91%", top: "35%", drift: -16, rise: 60, duration: 3.8, delay: 0.5 },
  { size: 18, left: "63%", top: "22%", drift: 13, rise: 45, duration: 3, delay: 0.2 },
]

export function BubbleField() {
  const reducedMotion = useReducedMotion() !== false
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {bubbles.map(({ size, left, top, drift, rise, duration, delay }) => (
        <motion.span key={left} className="absolute block rounded-full border border-emerald-700/15 bg-[radial-gradient(circle_at_30%_24%,rgba(255,255,255,0.75),transparent_45%,rgba(16,185,129,0.24))] dark:border-teal-300/25 dark:bg-[radial-gradient(circle_at_30%_24%,rgba(153,246,228,0.24),transparent_42%,rgba(20,184,166,0.15))]"
          style={{ width: size, height: size, left, top }}
          initial={reducedMotion ? false : { x: 0, y: 0, opacity: 0 }}
          animate={{ x: drift, y: -rise, opacity: 0.48 }}
          transition={reducedMotion ? { duration: 0 } : { duration, delay, ease: "easeOut" }}
        />
      ))}
    </div>
  )
}
