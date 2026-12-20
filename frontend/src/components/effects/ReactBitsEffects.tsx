import { useEffect, type ReactNode } from "react"
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { cn } from "@/lib/utils"

type Block = { children: ReactNode; className?: string }

export function SpotlightCard({ children, className }: Block) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const background = useMotionTemplate`radial-gradient(260px at ${x}px ${y}px, color-mix(in srgb, var(--primary) 12%, transparent), transparent)`
  const reduced = useReducedMotion()
  return (
    <div className={cn("group relative min-w-0 rounded-md border bg-card text-card-foreground", className)}
      onPointerMove={event => {
        if (reduced) return
        const rect = event.currentTarget.getBoundingClientRect()
        x.set(event.clientX - rect.left)
        y.set(event.clientY - rect.top)
      }}>
      {!reduced && <motion.div aria-hidden style={{ background }} className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100" />}
      {children}
    </div>
  )
}

export function CountUp({ value }: { value: number }) {
  const count = useMotionValue(0)
  const display = useTransform(count, n => Math.round(n).toLocaleString())
  const reduced = useReducedMotion()
  useEffect(() => {
    const controls = animate(count, value, { duration: reduced ? 0 : 0.65, ease: "easeOut" })
    return () => controls.stop()
  }, [count, value, reduced])
  return <motion.span className="tabular-nums">{display}</motion.span>
}

export function BlurText({ text }: { text: string }) {
  const reduced = useReducedMotion()
  return <motion.span initial={reduced ? false : { opacity: 0, filter: "blur(6px)" }}
    animate={{ opacity: 1, filter: "blur(0px)" }}>{text}</motion.span>
}

export function AnimatedPage({ children, className }: Block) {
  const reduced = useReducedMotion()
  return <motion.div className={cn("min-w-0", className)} initial={reduced ? false : { opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>{children}</motion.div>
}
