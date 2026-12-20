import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { hospitalThemes, type HospitalTheme, type ThemeMode } from "@/lib/hospitalThemes"

const key = "carenest.theme"
type Origin = { clientX: number; clientY: number; detail?: number }
const ThemeContext = createContext<{
  theme: ThemeMode
  setTheme: (mode: ThemeMode) => void
  toggleTheme: (origin?: Origin) => void
} | null>(null)

function initialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light"
  try {
    const saved = localStorage.getItem(key)
    if (saved === "dark" || saved === "light") return saved
  } catch { /* Storage may be disabled. */ }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function ThemeProvider({ children, hospital = "clinical" }: {
  children: ReactNode
  hospital?: HospitalTheme
}) {
  const [theme, setTheme] = useState(initialTheme)
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", theme === "dark")
    root.style.colorScheme = theme
    for (const token of ["--primary", "--ring"]) {
      if (hospital === "clinical") root.style.removeProperty(token)
      else root.style.setProperty(token, hospitalThemes[hospital][theme])
    }
    try { localStorage.setItem(key, theme) } catch { /* Keep in-memory preference. */ }
  }, [theme, hospital])

  function toggleTheme(origin?: Origin) {
    const update = () => setTheme(current => current === "dark" ? "light" : "dark")
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return update()
    const root = document.documentElement
    if (!document.startViewTransition) {
      root.classList.add("theme-transitioning")
      update()
      window.setTimeout(() => root.classList.remove("theme-transitioning"), 350)
      return
    }
    const point = origin?.detail === 0 ? undefined : origin
    const x = point?.clientX ?? innerWidth / 2
    const y = point?.clientY ?? innerHeight / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const transition = document.startViewTransition(() => flushSync(update))
    void transition.ready.then(() => {
      root.animate({
        clipPath: [0, radius].map(r => `circle(${r}px at ${x}px ${y}px)`),
      }, { duration: 440, easing: "ease-out", pseudoElement: "::view-transition-new(root)" })
    }).catch(() => { /* A newer transition can skip this animation. */ })
  }

  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error("useTheme requires ThemeProvider")
  return value
}
