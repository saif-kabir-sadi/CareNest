import {
  ArrowDown, ArrowRight, Building2, CalendarCheck, ClipboardList, FileText, FlaskConical, HeartPulse,
  Search, Stethoscope, Users,
} from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { CareNestNavbarLogo } from "@/components/brand/CareNestBrand"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import { roles, type Role } from "@/config/navigation"

export function LandingHero() {
  const { user } = useAuth()
  return (
    <section className="grid min-w-0 overflow-hidden rounded-md border bg-[#edf5ef] dark:bg-[#132b2b] md:grid-cols-[1.02fr_1fr]" aria-labelledby="home-title">
      <div className="min-w-0 self-center px-6 py-9 sm:px-10 sm:py-12 md:px-6 lg:px-10 xl:px-14 xl:py-16">
        <p className="mb-5 flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#096454] uppercase dark:text-teal-300">
          <HeartPulse className="size-4 shrink-0" aria-hidden="true"/> Multi-hospital care in Bangladesh
        </p>
        <h1 id="home-title" className="max-w-xl scroll-mt-24 text-[2.55rem] leading-[1.06] font-extrabold tracking-[-0.05em] text-[#102b28] sm:text-[3.7rem] md:text-[2.75rem] lg:text-[3.7rem] xl:text-[4.25rem] dark:text-white">
          Find care.<br/> <span className="text-[#096454] dark:text-teal-300">Stay connected.</span>
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-[#3e5554] lg:text-lg dark:text-slate-200">
          Find a hospital, book a doctor's appointment, and access your prescriptions and lab reports from one account.
        </p>
        <div className="mt-7 flex min-w-0 flex-wrap gap-2.5">
          <Button asChild size="lg" className="bg-[#096454] text-white hover:bg-[#084d40]">
            <a href="#hospitals">Find a hospital <ArrowDown aria-hidden="true"/></a>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-card">
            {user ? <a href="#your-care">Your account <ArrowRight aria-hidden="true"/></a> :
              <a href="#how-it-works">How it works <ArrowRight aria-hidden="true"/></a>}
          </Button>
        </div>
      </div>
      <figure className="relative m-0 min-w-0 overflow-hidden bg-[#c5d6ce]">
        <img className="aspect-[4/3] h-full w-full object-cover md:absolute md:inset-0 md:aspect-auto"
          src={import.meta.env.BASE_URL + "care-consultation.webp"} width={1200} height={900} fetchPriority="high"
          alt="A doctor talks with a patient in a consultation room"/>
      </figure>
    </section>
  )
}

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
  return (
    <section id="how-it-works" className="scroll-mt-24 space-y-5" aria-labelledby="journey-title">
      <header className="max-w-2xl space-y-2">
        <h2 id="journey-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">From the first search to your follow-up</h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">See what to do before, during, and after your visit.</p>
      </header>
      <ol className="grid min-w-0 gap-4 md:grid-cols-3">
        {steps.map(({ title, text, icon: Icon, theme }, index) => (
          <li key={title} className="relative flex min-w-0 flex-col gap-4 rounded-md border border-l-[3px] border-l-primary/55 bg-card p-5 shadow-sm sm:p-6">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <div className={`grid size-11 shrink-0 place-items-center rounded-md ${theme}`}>
                <Icon className="size-5" aria-hidden="true"/>
              </div>
              <span className="font-mono text-xs font-semibold tracking-wide text-muted-foreground">STEP {index + 1}</span>
            </div>
            <div>
              <h3 className="text-lg leading-snug font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Button asChild variant="outline" className="bg-card"><a href="#hospitals">Explore hospitals <ArrowRight aria-hidden="true"/></a></Button>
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

export function PortalsAndFooter() {
  const { user } = useAuth()
  return (
    <>
      <section id="portals" className="scroll-mt-24" aria-labelledby="portals-title">
        <div className="mb-5 flex min-w-0 flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="portals-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">CareNest portals</h2>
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
      <footer className="flex min-w-0 flex-wrap items-center justify-between gap-4 border-t pt-5">
        <Link to="/" aria-label="CareNest home"><CareNestNavbarLogo/></Link>
        <nav aria-label="Footer" className="flex min-w-0 flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-muted-foreground">
          <a className="hover:text-primary" href="#hospitals">Hospitals</a>
          <a className="hover:text-primary" href="#how-it-works">How it works</a>
          <a className="inline-flex items-center gap-1.5 hover:text-primary" href="#portals"><Users className="size-4" aria-hidden="true"/> Portals</a>
          {!user && <Link className="text-primary hover:underline" to="/register">Create a patient account</Link>}
        </nav>
      </footer>
    </>
  )
}
