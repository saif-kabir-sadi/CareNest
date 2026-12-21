import { Link, Outlet, useLocation } from "react-router-dom"
import { CareNestMark, CareNestNavbarLogo } from "@/components/brand/CareNestBrand"
import { AnimatedPage } from "@/components/effects/ReactBitsEffects"
import { HeaderActions } from "./HeaderActions"

export function PublicLayout() {
  const { pathname } = useLocation()
  return <div className="bg-dot-grid min-h-dvh">
    <header className="glass-surface sticky top-0 z-30 border-b bg-background/90">
      <div className="brand-accent-bar" />
      <nav className="mx-auto flex min-h-16 min-w-0 max-w-7xl items-center gap-2 px-2 sm:px-6">
        <Link to="/" aria-label="CareNest home">
          <CareNestMark className="size-8 sm:hidden" />
          <div className="hidden sm:block"><CareNestNavbarLogo /></div>
        </Link>
        {pathname === "/" && <div className="ml-6 hidden items-center gap-5 text-sm font-semibold text-muted-foreground lg:flex">
          <a className="hover:text-primary" href="#hospitals">Hospitals</a>
          <a className="hover:text-primary" href="#how-it-works">How it works</a>
          <a className="hover:text-primary" href="#portals">Portals</a>
          <a className="hover:text-primary" href="#contact">Contact</a>
        </div>}
        <HeaderActions publicPage />
      </nav>
    </header>
    <main className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6">
      <AnimatedPage key={pathname}><Outlet /></AnimatedPage>
    </main>
  </div>
}
