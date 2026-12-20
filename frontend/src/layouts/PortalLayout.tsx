import { useEffect, useRef, useState } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { Menu, PanelLeft, X } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { CareNestNavbarLogo } from "@/components/brand/CareNestBrand"
import { AnimatedPage } from "@/components/effects/ReactBitsEffects"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Content } from "@radix-ui/react-dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/primitives"
import { directory, navigation, roles, type Role } from "@/config/navigation"
import { useAuth } from "@/context/AuthContext"
import { cn } from "@/lib/utils"
import { HeaderActions, useUnread } from "./HeaderActions"

function Sidebar({ role, collapsed = false, close }: { role: Role; collapsed?: boolean; close?: () => void }) {
  const { pathname, search, hash } = useLocation()
  const count = useUnread()
  return <>
    <div className="flex h-16 min-w-0 items-center border-b px-4">
      <CareNestNavbarLogo collapsed={collapsed} />
    </div>
    <nav aria-label="Portal navigation" className="grid min-w-0 gap-1 p-3">
      <p className={collapsed ? "sr-only" : "px-3 py-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground"}>{roles[role]}</p>
      {[...navigation[role], directory].map(({ label, icon: Icon, to, badge }) => {
        const active = pathname + search + hash === to
        const link = <Link to={to} onClick={close} aria-current={active ? "page" : undefined}
          className={cn("flex min-w-0 items-center gap-3 rounded-md px-3 py-3 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring",
            active ? "bg-primary text-primary-foreground" : "hover:bg-sidebar-accent",
            collapsed && "justify-center", to === "/" && "mt-5 border")}>
          <Icon className="size-4 shrink-0" />
          <span className={collapsed ? "sr-only" : "truncate"}>{label}</span>
          {!collapsed && badge && count > 0 && <Badge variant="secondary" className="ml-auto">{count}</Badge>}
        </Link>
        return <Tooltip key={to}>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          {collapsed && <TooltipContent side="right">{label}</TooltipContent>}
        </Tooltip>
      })}
    </nav>
  </>
}

export function PortalLayout() {
  const { user } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion()
  const location = useLocation()
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    setOpen(false)
    const target = document.getElementById(location.hash.slice(1))
    if (target && main.current?.contains(target)) target.scrollIntoView()
    else main.current?.scrollTo(0, 0)
  }, [location])
  useEffect(() => {
    const desktop = matchMedia("(min-width: 64rem)")
    const close = () => setOpen(false)
    desktop.addEventListener("change", close)
    return () => desktop.removeEventListener("change", close)
  }, [])
  if (!user) return <Outlet />
  return <div className="flex h-dvh min-w-0 overflow-hidden">
    <aside className={cn("hidden min-w-0 shrink-0 overflow-y-auto border-r bg-sidebar lg:block", collapsed ? "w-[72px]" : "w-64")}>
      <Sidebar role={user.role} collapsed={collapsed} />
    </aside>
    <div className="bg-dot-grid flex min-w-0 flex-1 flex-col">
      <header className="glass-surface flex h-16 min-w-0 shrink-0 items-center gap-2 border-b bg-background/90 px-2 sm:px-5">
        <Button variant="ghost" size="icon" className="hidden lg:inline-flex" aria-label="Toggle sidebar"
          aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}><PanelLeft /></Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button variant="ghost" size="icon" aria-label="Open navigation" className="lg:hidden"><Menu /></Button></DialogTrigger>
          <DialogPortal>
            <DialogOverlay />
            <Content asChild aria-describedby={undefined}>
              <motion.div initial={reduced ? false : { x: "-100%" }} animate={{ x: 0 }} transition={{ duration: 0.2 }}
                className="fixed inset-y-0 left-0 z-50 w-72 max-w-[92vw] overflow-y-auto bg-sidebar">
                <DialogTitle className="sr-only">Navigation</DialogTitle>
                <DialogClose asChild><Button aria-label="Close navigation" variant="ghost" size="icon" className="absolute right-2 top-3"><X /></Button></DialogClose>
                <Sidebar role={user.role} close={() => setOpen(false)} />
              </motion.div>
            </Content>
          </DialogPortal>
        </Dialog>
        <span className="max-w-[30vw] truncate rounded-full bg-secondary px-2 py-1 text-xs font-semibold">{roles[user.role]}</span>
        <span className="hidden max-w-[32vw] truncate text-sm text-muted-foreground md:block">{user.hospitalName}</span>
        <HeaderActions />
      </header>
      <main ref={main} className="min-w-0 flex-1 overflow-y-auto px-4 sm:px-6">
        <AnimatedPage className="mx-auto max-w-7xl"><Outlet /></AnimatedPage>
      </main>
    </div>
  </div>
}
