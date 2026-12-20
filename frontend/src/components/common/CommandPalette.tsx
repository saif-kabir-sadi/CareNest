import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Moon, Search, Sun } from "lucide-react"
import { useTheme } from "@/context/ThemeContext"
import { directory, guestLinks, navigation, type Role } from "@/config/navigation"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function CommandPalette({ role }: { role?: Role }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        if (!event.repeat) setOpen(value => !value)
      }
    }
    window.addEventListener("keydown", shortcut)
    return () => window.removeEventListener("keydown", shortcut)
  }, [])
  useEffect(() => {
    if (!open) {
      setQuery("")
      setIndex(0)
    }
  }, [open])
  const results = [
    ...[directory, ...(role ? navigation[role] : guestLinks)].map(({ label, icon, to }) =>
      ({ label, icon, run: () => navigate(to) })),
    { label: theme === "dark" ? "Light mode" : "Dark mode", icon: theme === "dark" ? Sun : Moon, run: () => toggleTheme() },
  ].filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase()))

  function select(i: number) {
    if (!results[i]) return
    setOpen(false)
    results[i].run()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button aria-label="Quick navigation" variant="ghost" className="px-2">
          <Search /><kbd className="hidden text-xs text-muted-foreground md:block">Ctrl K</kbd>
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>Quick navigation</DialogTitle>
        <Input aria-label="Find a page or action" placeholder="Find a page or action" value={query}
          onChange={event => { setQuery(event.target.value); setIndex(0) }}
          onKeyDown={event => {
            if (event.key === "Enter") select(index)
            if (results.length && ["ArrowUp", "ArrowDown"].includes(event.key)) {
              event.preventDefault()
              const next = (index + (event.key === "ArrowUp" ? -1 : 1) + results.length) % results.length
              setIndex(next)
              document.getElementById("command-" + next)?.scrollIntoView({ block: "nearest" })
            }
          }} />
        <span className="sr-only" aria-live="polite">{results[index]?.label}</span>
        <div className="grid min-w-0 gap-1">
          {!results.length && <p role="status">No matches found.</p>}
          {results.map(({ label, icon: Icon }, i) => (
            <Button key={label} id={"command-" + i} variant={index === i ? "secondary" : "ghost"}
              className="justify-start" onClick={() => select(i)}><Icon />{label}</Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
