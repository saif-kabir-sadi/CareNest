import {
  ArrowRight, Building2, CalendarCheck, ClipboardList, FileText, FlaskConical, HeartPulse,
  Search, Stethoscope,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import { roles, type Role } from "@/config/navigation"

const steps = [
  {
    title: "Find the right hospital", icon: Search, theme: "bg-accent text-accent-foreground",
    text: "Search by name or city. Compare specialties, locations, and emergency availability.",
  },
  {
    title: "Book your appointment", icon: CalendarCheck, theme: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
    text: "Choose a doctor, check chamber hours, and reserve an available slot. Your appointment token appears in your portal.",
  },
  {
    title: "Follow up from your account", icon: FileText, theme: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    text: "Revisit your doctor's instructions, download your prescription, and open your lab reports as they become available.",
  },
]

export function CareJourney() {
  const reducedMotion = useReducedMotion()
  return (
    <section id="how-it-works" className="scroll-mt-24 space-y-5" aria-labelledby="journey-title">
      <header className="mx-auto max-w-2xl space-y-3 text-center">
        <h2 id="journey-title" className="landing-title">From the first search to your follow-up</h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">See what to do before, during, and after your visit.</p>
      </header>
      <ol className="grid min-w-0 gap-4 md:grid-cols-3">
        {steps.map(({ title, text, icon: Icon, theme }, index) => (
          <motion.li key={title} initial={reducedMotion ? false : { y: 10, opacity: 0.8 }}
            whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: 0.25 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.28, delay: index * 0.07 }}
            className="flex min-w-0 flex-col items-center gap-4 rounded-md border bg-card p-5 text-center shadow-sm sm:p-7">
            <div className="flex min-w-0 flex-col items-center gap-3">
              <div className={`grid size-12 shrink-0 place-items-center rounded-full ${theme}`}>
                <Icon className="size-5" aria-hidden="true"/>
              </div>
              <span className="font-mono text-xs font-semibold tracking-wide text-muted-foreground">STEP {index + 1}</span>
            </div>
            <div>
              <h3 className="text-lg leading-snug font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </motion.li>
        ))}
      </ol>

    </section>
  )
}

const portals = [
  { role: "PATIENT", icon: HeartPulse, text: "Book visits, manage your health profile, and view prescriptions and lab reports." },
  { role: "DOCTOR", icon: Stethoscope, text: "Manage chamber hours, consult from the patient queue, and issue digital prescriptions." },
  { role: "HOSPITAL_COMMITTEE", icon: ClipboardList, text: "Coordinate appointments, doctors, schedules, lab staff, and report audits." },
  { role: "LAB_ASSISTANT", icon: FlaskConical, text: "Upload diagnostic reports for patients and manage hospital report files." },
  { role: "PLATFORM_ADMIN", icon: Building2, text: "Manage the hospital network, track activity, and create committee accounts." },
] satisfies { role: Role; icon: typeof HeartPulse; text: string }[]

export function LandingPortals() {
  const { user } = useAuth()
  return (
    <section id="portals" className="scroll-mt-24" aria-labelledby="portals-title">
      <div className="mb-5 flex min-w-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="portals-title" className="landing-title">CareNest portals</h2>
          <p className="mt-2 text-sm text-muted-foreground">Each account opens the workspace for its role.</p>
        </div>
        <Button asChild variant="outline">
          <Link to={user ? getDashboardPathForRole(user.role) : "/login"}>
            {user ? "Open your portal" : "Sign in to your portal"} <ArrowRight aria-hidden="true"/>
          </Link>
        </Button>
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {portals.map(({ role, text, icon: Icon }) => (
          <article key={role} className="min-w-0 rounded-md border bg-card p-4">
            <div className="mb-3 grid size-9 place-items-center rounded-md bg-accent text-accent-foreground">
              <Icon className="size-5" aria-hidden="true"/>
            </div>
            <h3 className="font-bold">{role === "HOSPITAL_COMMITTEE" ? "Hospital committee" : roles[role]}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
