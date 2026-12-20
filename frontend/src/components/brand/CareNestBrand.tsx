import { useId } from "react"
import { cn } from "@/lib/utils"

export function CareNestMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={cn("size-10 shrink-0 text-primary", className)}>
      <path fill="currentColor" d="M24 2 44 9v13q0 15-20 24Q4 37 4 22V9Z" />
      <path fill="var(--primary-foreground)" d="M20 10h8v8h8v8h-8v8h-8v-8h-8v-8h8Z" />
      <path fill="currentColor" d="M24 26 20 22a2.8 2.8 0 0 1 4-4 2.8 2.8 0 0 1 4 4Z" />
    </svg>
  )
}

export function CareNestNavbarLogo({ collapsed, role }: { collapsed?: boolean; role?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <CareNestMark />
      <span className={collapsed ? "sr-only" : "truncate text-xl font-extrabold tracking-tight"}>
        Care<span className="text-primary">Nest</span>
      </span>
      {!collapsed && role && (
        <span className="max-w-[40%] shrink-0 truncate rounded-full bg-accent px-2 py-1 text-xs font-semibold text-accent-foreground">
          {role}
        </span>
      )}
    </div>
  )
}

export function CareNestHospitalIllustration({ className, variant = "auto" }: {
  className?: string
  variant?: "light" | "dark" | "auto"
}) {
  const windows = useId()
  return (
    <svg viewBox="0 0 640 300" aria-hidden="true" className={cn("w-full",
      variant === "auto" && "text-[#e0eff5] dark:text-[#254361]",
      variant === "light" && "text-[#e0eff5]", variant === "dark" && "text-[#254361]", className)}>
      <defs>
        <pattern id={windows} width="32" height="32" patternUnits="userSpaceOnUse">
          <rect x="4" y="5" width="24" height="20" rx="2" fill="#155e75" />
          <path d="M5 6h22L5 23Z" fill="#67e8f9" opacity=".45" />
          <path d="M16 5v20" stroke="currentColor" />
        </pattern>
      </defs>
      <circle cx="320" cy="154" r="144" fill="#14b8a6" opacity=".11" />
      <circle cx="500" cy="66" r="24" fill="#fbbf24" />
      <path d="M30 272H610" stroke="#648da5" strokeWidth="3" />
      <path d="M270 272h100l42 26H228Z" fill="#94a3b8" opacity=".45" />
      {[0, 1].map(side => (
        <g key={side} transform={side ? "translate(640) scale(-1 1)" : undefined}>
          <rect x="84" y="112" width="160" height="159" fill="currentColor" />
          <path d="M78 112h166M84 239h160" stroke="#0e7490" strokeWidth="8" />
          <rect x="96" y="128" width="128" height="96" fill={`url(#${windows})`} />
          <path d="M196 112h48v159h-12Z" fill="#102a43" opacity=".2" />
          {[48, 116, 182].map((x, i) => (
            <g key={x} transform={`translate(${x} 271) scale(${i ? .64 : 1})`}>
              <ellipse cy="-54" rx="23" ry="41" fill={i ? "#0d9488" : "#2dd4bf"} />
              <path d="M0 0v-70m0 36-13-14m13 3 12-14" stroke="#115e59" strokeWidth="4" />
            </g>
          ))}
        </g>
      ))}
      <rect x="232" y="44" width="176" height="227" fill="currentColor" />
      <path d="M226 44h188M252 203h136" stroke="#0d9488" strokeWidth="10" />
      <path d="M313 55h14v12h12v14h-12v12h-14V81h-12V67h12Z" fill="#ef4444" />
      <rect x="256" y="96" width="128" height="96" fill={`url(#${windows})`} />
      <path d="M268 208h104v63H268Z" fill="#164e63" />
      <path d="M288 271v-52h64v52m-32-52v52" fill="#38bdf8" fillOpacity=".35" stroke="#a5f3fc" strokeWidth="3" />
    </svg>
  )
}
