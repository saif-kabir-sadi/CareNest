import { ArrowRight, ChevronDown, ExternalLink, MessageSquare, PhoneCall } from "lucide-react"
import { Link } from "react-router-dom"
import { CareNestNavbarLogo } from "@/components/brand/CareNestBrand"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/AuthContext"

const projectIssues = "https://github.com/saif-kabir-sadi/CareNest/issues"

export function LandingHelp() {
  const { user } = useAuth()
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
  return (
    <>
      <section id="faq" className="grid min-w-0 scroll-mt-24 gap-5 lg:grid-cols-[1fr_2fr]" aria-labelledby="faq-title">
        <div>
          <h2 id="faq-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Frequently asked questions</h2>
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
      </section>
      <section id="contact" className="grid min-w-0 scroll-mt-24 gap-5 rounded-md border bg-[#edf5ef] p-5 sm:p-8 lg:grid-cols-[1fr_2fr] dark:bg-[#132b2b]" aria-labelledby="contact-title">
        <div className="space-y-2">
          <h2 id="contact-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Contact</h2>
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
      </section>
      <footer className="min-w-0 border-t">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-5 py-5">
          <Link to="/" aria-label="CareNest home"><CareNestNavbarLogo/></Link>
          <nav aria-label="Footer" className="flex min-w-0 flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-muted-foreground">
            <a className="hover:text-primary" href="#hospitals">Hospitals</a>
            <a className="hover:text-primary" href="#how-it-works">How it works</a>
            <a className="hover:text-primary" href="#portals">Portals</a>
            <a className="hover:text-primary" href="#faq">FAQ</a>
            <a className="hover:text-primary" href="#contact">Contact</a>
            {!user && <Link className="text-primary hover:underline" to="/register">Create a patient account</Link>}
          </nav>
        </div>
        <p className="border-t pt-5 text-center text-sm text-muted-foreground">
          Made with <span role="img" aria-label="love">❤️</span> by <strong className="font-semibold text-foreground">Saif Kabir Sadi</strong>
        </p>
      </footer>
    </>
  )
}
