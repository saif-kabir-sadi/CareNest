import { useState, type ReactNode } from "react"
import { RefreshCw, RotateCw, ZoomIn, ZoomOut, type LucideIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { BlurText, CountUp, SpotlightCard } from "@/components/effects/ReactBitsEffects"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

type Heading = { title: string; description?: string; actions?: ReactNode }

export function PageHeader({ title, description, actions }: Heading) {
  return <header className="flex min-w-0 flex-wrap items-center justify-between gap-3">
    <div className="min-w-0 break-words">
      <h1 className="text-2xl font-bold"><BlurText text={title} /></h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
    {actions}
  </header>
}

export function MetricStatCard({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) {
  return <SpotlightCard className="p-5">
    <div className="flex min-w-0 items-center justify-between gap-2 text-sm text-muted-foreground">
      <span className="break-words">{label}</span><Icon className="size-5 shrink-0 text-primary" />
    </div>
    <div className="mt-3 text-3xl font-bold"><CountUp value={value} /></div>
  </SpotlightCard>
}

export function RefreshButton({ onRefresh, busy }: { onRefresh: () => void; busy?: boolean }) {
  const reduced = useReducedMotion()
  return <Button type="button" variant="outline" disabled={busy} onClick={onRefresh}>
    <motion.span animate={{ rotate: busy && !reduced ? 360 : 0 }} transition={{ repeat: busy && !reduced ? Infinity : 0 }}>
      <RefreshCw />
    </motion.span>Refresh
  </Button>
}

export function EmptyState({ title, description, actions }: Heading) {
  return <div className="space-y-2 rounded-md border border-dashed p-8 text-center">
    <h3 className="font-semibold">{title}</h3>
    <p className="text-sm text-muted-foreground">{description}</p>{actions}
  </div>
}

export function ImagePreviewModal({ src, title, onClose }: { src?: string; title: string; onClose: () => void }) {
  return <Dialog open={!!src} onOpenChange={open => !open && onClose()}>
    <DialogContent className="max-w-4xl" aria-describedby={undefined}>
      <DialogTitle className="pr-9">{title}</DialogTitle>
      {src && <Scan key={src} src={src} title={title} />}
    </DialogContent>
  </Dialog>
}

function Scan({ src, title }: { src: string; title: string }) {
  const [zoom, setZoom] = useState(100)
  const [rotation, setRotation] = useState(0)
  const [ratio, setRatio] = useState(1)
  const sideways = rotation % 180 !== 0
  return <>
    <div className="flex min-w-0 items-center justify-center gap-2">
      <Button size="icon" aria-label="Zoom out" disabled={zoom <= 25} onClick={() => setZoom(zoom - 25)}><ZoomOut /></Button>
      <Button variant="outline" onClick={() => setZoom(100)}>{zoom}%</Button>
      <Button size="icon" aria-label="Zoom in" disabled={zoom >= 400} onClick={() => setZoom(zoom + 25)}><ZoomIn /></Button>
      <Button size="icon" variant="outline" aria-label="Rotate clockwise" onClick={() => setRotation((rotation + 90) % 360)}><RotateCw /></Button>
    </div>
    <div className="max-h-[60dvh] overflow-auto bg-muted">
      <div className="relative mx-auto overflow-hidden" style={{ width: zoom + "%", aspectRatio: sideways ? 1 / ratio : ratio }}>
        <img src={src} alt={title} className="absolute left-1/2 top-1/2 max-w-none"
          onLoad={({ currentTarget: img }) => setRatio(img.naturalWidth / img.naturalHeight)}
          style={{ width: sideways ? ratio * 100 + "%" : "100%", transform: `translate(-50%, -50%) rotate(${rotation}deg)` }} />
      </div>
    </div>
  </>
}
