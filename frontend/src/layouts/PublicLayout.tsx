import { Link, Outlet, useLocation } from "react-router-dom"
import { CareNestMark, CareNestNavbarLogo } from "@/components/brand/CareNestBrand"
import { AnimatedPage } from "@/components/effects/ReactBitsEffects"
import { HeaderActions } from "./HeaderActions"

export function PublicLayout() {
  const { pathname } = useLocation()
  const isHome = pathname === "/"
  const pageKey = pathname === "/login" || pathname === "/register" ? "/auth" : pathname
  return <div className={isHome ? "min-h-dvh" : "bg-dot-grid min-h-dvh"}>
    <header className={isHome ? "glass-surface sticky top-0 z-30 border-b bg-[#fcfaf6]/95 dark:bg-background/95" : "glass-surface sticky top-0 z-30 border-b bg-background/90"}>
      {!isHome && <div className="brand-accent-bar" />}
      <nav className="mx-auto flex min-h-16 min-w-0 max-w-7xl items-center gap-2 px-2 sm:px-6">
        <Link to="/" aria-label="CareNest home">
          <CareNestMark className="size-8 sm:hidden" />
          <div className="hidden sm:block"><CareNestNavbarLogo /></div>
        </Link>
        {isHome && <div className="ml-6 hidden items-center gap-5 text-sm font-semibold text-muted-foreground lg:flex">
          <a className="hover:text-primary" href="#hospitals">Hospitals</a>
          <a className="hover:text-primary" href="#specialties">Specialties</a>
          <a className="hover:text-primary" href="#how-it-works">How it works</a>
          <a className="hover:text-primary" href="#portals">Portals</a>
          <a className="hover:text-primary" href="#contact">Contact</a>
        </div>}
        <HeaderActions publicPage />
      </nav>
    </header>
    <main className={isHome ? "min-w-0 w-full" : "mx-auto min-w-0 max-w-7xl px-4 sm:px-6"}>
      <AnimatedPage key={pageKey}><Outlet /></AnimatedPage>
    </main>
  </div>
}
