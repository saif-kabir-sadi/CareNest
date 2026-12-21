import { ArrowRight, ChevronDown, ExternalLink, MessageSquare, PhoneCall } from "lucide-react"
import { Link } from "react-router-dom"
import { CareNestMark } from "@/components/brand/CareNestBrand"
import { Button } from "@/components/ui/button"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"

const projectIssues = "https://github.com/saif-kabir-sadi/CareNest/issues"

const questions = [
  {
    title: "Do I need an account to browse hospitals?",
    answer: "Anyone can view hospitals, specialties, and doctor schedules. Sign in with a patient account when you're ready to book.",
  },
  {
    title: "Where can I find my appointment token?",
    answer: "Open Appointments in your patient portal to see your token, visit time, and confirmation status.",
  },
  {
    title: "How do I get my prescription or lab report?",
    answer: "Sign in to your patient portal. Use Prescriptions to view care instructions and download a PDF, or Lab reports to find files uploaded by the hospital.",
  },
]

export function LandingHelp() {
  return (
    <>
      <section id="faq" className="landing-band landing-band--paper landing-section" aria-labelledby="faq-title">
        <div className="landing-container grid min-w-0 items-start gap-6 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="faq-title" className="landing-title">Frequently asked questions</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">Find help with booking, appointment tokens, and getting your records.</p>
          </div>
          <div className="grid min-w-0 gap-2">
            {questions.map(({ title, answer }) => (
              <details key={title} className="group min-w-0 rounded-md border bg-card">
                <summary className="flex min-w-0 cursor-pointer list-none items-center justify-between gap-3 rounded-md px-4 py-3.5 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {title}<ChevronDown className="size-4 shrink-0 text-primary group-open:rotate-180" aria-hidden="true"/>
                </summary>
                <p className="border-t px-4 py-3.5 text-sm leading-relaxed text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section id="contact" className="landing-band landing-band--sage landing-section" aria-labelledby="contact-title">
        <div className="landing-container grid min-w-0 items-start gap-6 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-2">
            <h2 id="contact-title" className="landing-title">Contact</h2>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">For help with a visit, reach out to your hospital. For website feedback, use the CareNest project page.</p>
          </div>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <article className="flex min-w-0 flex-col gap-3 rounded-md border bg-card p-4 sm:p-5">
              <PhoneCall className="size-5 text-primary" aria-hidden="true"/>
              <h3 className="font-bold">Contact your hospital</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">Find the hospital's phone number in the directory for appointment and report questions.</p>
              <Button asChild variant="link" className="mt-auto h-auto justify-start px-0">
                <a href="#hospitals">Find hospital contacts <ArrowRight aria-hidden="true"/></a>
              </Button>
            </article>
            <article className="flex min-w-0 flex-col gap-3 rounded-md border bg-card p-4 sm:p-5">
              <MessageSquare className="size-5 text-primary" aria-hidden="true"/>
              <h3 className="font-bold">Website feedback</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">Report a bug or suggest a feature. Keep patient and appointment details out of public issues.</p>
              <Button asChild variant="link" className="mt-auto h-auto justify-start px-0">
                <a href={projectIssues}>Open GitHub Issues <ExternalLink aria-hidden="true"/></a>
              </Button>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}

export function LandingFooter() {
  const { user } = useAuth()
  return (
    <footer className="landing-footer min-w-0 w-full">
      <div className="landing-container">
        <div className="grid min-w-0 gap-7 py-9 sm:grid-cols-2 sm:gap-10 sm:py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Link to="/" aria-label="CareNest home" className="inline-flex min-w-0 items-center gap-2 font-bold">
              <CareNestMark className="size-9 text-[#76d9c6] [--primary-foreground:#0a2026]"/>
              <span className="text-xl text-white">Care<span className="text-[#76d9c6]">Nest</span></span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#c5dddd]">Search hospitals, book a doctor, and keep track of your care after the visit.</p>
          </div>
          <nav aria-label="Explore CareNest" className="grid min-w-0 content-start gap-2 text-sm">
            <h2 className="mb-1 font-bold text-white">Explore CareNest</h2>
            <a href="#hospitals">Hospitals</a>
            <a href="#specialties">Specialties</a>
            <a href="#how-it-works">How it works</a>
            <a href="#portals">Portals</a>
          </nav>
          <nav aria-label="Account and support" className="grid min-w-0 content-start gap-2 text-sm">
            <h2 className="mb-1 font-bold text-white">Account & support</h2>
            {user ? <Link to={getDashboardPathForRole(user.role)}>My dashboard</Link> : <Link to="/register">Create a patient account</Link>}
            <a href="#faq">FAQ</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
        <p className="border-t border-white/15 py-4 text-center text-sm text-[#c5dddd]">
          Made with <span role="img" aria-label="love">❤️</span> by <strong className="font-semibold text-white">Saif Kabir Sadi</strong>
        </p>
      </div>
    </footer>
  )
}
