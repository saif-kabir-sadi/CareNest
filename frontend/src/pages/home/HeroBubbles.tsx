import { useState } from "react"
import { Pause, Play } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"

const bubbles = [
  { size: 32, left: "8%", top: "85%", drift: 12, rise: 105, duration: 9, delay: 0 },
  { size: 52, left: "38%", top: "95%", drift: -25, rise: 185, duration: 12, delay: 1 },
  { size: 105, left: "78%", top: "80%", drift: -30, rise: 210, duration: 15, delay: 0 },
  { size: 29, left: "83%", top: "55%", drift: 24, rise: 130, duration: 10, delay: 2 },
  { size: 73, left: "91%", top: "35%", drift: -16, rise: 120, duration: 11, delay: 1 },
  { size: 18, left: "63%", top: "22%", drift: 13, rise: 85, duration: 8, delay: 0 },
]

export function useHeroMotion() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(true)
  return { enabled: enabled && reduced === false, canToggle: reduced === false, toggle: () => setEnabled(value => !value) }
}

export function BubbleField({ enabled }: { enabled: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {bubbles.map(({ size, left, top, drift, rise, duration, delay }) => (
        <motion.span key={left} className="absolute block rounded-full border border-emerald-700/15 bg-[radial-gradient(circle_at_30%_24%,rgba(255,255,255,0.75),transparent_45%,rgba(16,185,129,0.24))] dark:border-teal-300/25 dark:bg-[radial-gradient(circle_at_30%_24%,rgba(153,246,228,0.24),transparent_42%,rgba(20,184,166,0.15))]"
          style={{ width: size, height: size, left, top }}
          initial={false}
          animate={enabled ? { x: [0, drift, 0], y: [0, -rise], opacity: [0, 0.78, 0.6, 0] } : { x: 0, y: 0, opacity: 0.48 }}
          transition={enabled ? { duration, delay, repeat: Infinity, ease: "linear" } : { duration: 0 }}
        />
      ))}
    </div>
  )
}

export function BubbleToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <Button type="button" variant="ghost" size="sm" onClick={onToggle}
      className="mt-3 gap-1.5 px-1 text-xs text-[#3e5554] hover:bg-emerald-700/10 dark:text-teal-100">
      {enabled ? <><Pause aria-hidden="true"/> Pause bubbles</> : <><Play aria-hidden="true"/> Play bubbles</>}
    </Button>
  )
}
