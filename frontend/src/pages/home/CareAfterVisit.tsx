import { ArrowRight, Bell, FileText, FlaskConical } from "lucide-react"
import { Link } from "react-router-dom"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"

const followUp = [
  { title: "Prescriptions & care instructions", icon: FileText, description: "Read your doctor's instructions and save a PDF copy of your prescription." },
  { title: "Lab reports", icon: FlaskConical, description: "Open scans or download diagnostic reports when your hospital uploads them." },
  { title: "Appointment updates", icon: Bell, description: "Check confirmation status, visit time, and new notifications in your account." },
]

export function CareAfterVisit() {
  const { user } = useAuth()
  return (
    <section className="landing-band landing-band--sage landing-section" aria-labelledby="after-visit">
      <div className="landing-container grid min-w-0 items-center gap-7 lg:grid-cols-2 lg:gap-14">
        <figure className="relative m-0 min-w-0 rounded-tl-[3.5rem] rounded-br-[3.5rem] bg-[#e2eee4] p-3 sm:p-4 dark:bg-[#203b36]">
          <img src={import.meta.env.BASE_URL + "care-consultation.webp"} width={1200} height={900} loading="lazy" decoding="async"
            alt="A doctor speaking with a patient in a consultation room"
            className="aspect-[4/3] w-full rounded-tl-[3rem] rounded-br-[3rem] object-cover"/>
        </figure>
        <div className="min-w-0">
          <h2 id="after-visit" className="landing-title">Your care continues<br className="hidden lg:block"/> after the visit.</h2>
          <dl className="mt-5 divide-y">
            {followUp.map(({ title, icon: Icon, description }) => (
              <div key={title} className="flex min-w-0 gap-3 py-3.5">
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"><Icon className="size-4" aria-hidden="true"/></div>
                <div className="min-w-0"><dt className="font-bold">{title}</dt><dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</dd></div>
              </div>
            ))}
          </dl>
          <Button asChild variant="outline" className="mt-4 bg-card">
            <Link to={user ? getDashboardPathForRole(user.role) : "/login"}>{user ? "Open my dashboard" : "Sign in to access your records"} <ArrowRight aria-hidden="true"/></Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
