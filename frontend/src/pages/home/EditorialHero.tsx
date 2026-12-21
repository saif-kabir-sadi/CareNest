import { ArrowRight, CalendarDays, ClipboardList, HeartPulse, Hospital, Plus } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import { BubbleField } from "./HeroBubbles"

export function EditorialHero({ hospitalCount }: { hospitalCount?: number }) {
  const { user } = useAuth()
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#fffaf3_10%,#f5f6ec_60%,#eaf4eb)] dark:bg-[linear-gradient(115deg,#101e2c_10%,#132b2b_66%,#173729)]" aria-labelledby="home-title">
      <div className="landing-container grid min-w-0 items-center gap-3 lg:grid-cols-[1.08fr_1fr]">
        <div className="relative min-w-0 py-10 sm:py-14 lg:py-20">
          <BubbleField/>
          <div className="relative max-w-2xl">
            <p className="mb-5 flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#076251] uppercase dark:text-teal-300">
              <HeartPulse className="size-4 shrink-0" aria-hidden="true"/> Hospital appointments in Bangladesh
            </p>
            <h1 id="home-title" className="max-w-xl text-[clamp(2.55rem,6.8vw,5.25rem)] leading-[1.02] font-extrabold tracking-[-0.055em] text-[#112a2b] dark:text-white">
              Your next visit<br className="hidden sm:block"/> starts <span className="text-[#087264] dark:text-teal-300">here.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#425957] sm:text-lg dark:text-slate-200">
              Find a hospital, choose a doctor's appointment slot, and keep your prescriptions and lab reports in one place.
            </p>
            <div className="mt-7 flex min-w-0 flex-wrap gap-3">
              <Button asChild size="lg" className="h-11 bg-[#096454] px-5 text-white shadow-sm hover:bg-[#084d40]">
                <a href="#hospitals">Find a hospital <ArrowRight aria-hidden="true"/></a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 bg-card px-5">
                {user ? <a href="#your-care">My account</a> : <a href="#how-it-works">How it works</a>}
              </Button>
            </div>
          </div>
        </div>
        <div className="relative mx-auto min-h-[18rem] w-full max-w-md self-end overflow-hidden sm:min-h-[25rem] lg:min-h-[32rem] lg:max-w-none">
          <div className="absolute inset-x-[12%] bottom-0 top-[12%] rounded-t-[50%] bg-[#cce8d8] dark:bg-[#235242]" aria-hidden="true"/>
          <div className="absolute inset-x-[8%] bottom-[-18%] top-[7%] rounded-[50%] border border-teal-900/15 dark:border-teal-200/20" aria-hidden="true"/>
          <Plus className="absolute top-[22%] left-[9%] size-6 text-[#65998e] sm:size-8 dark:text-teal-400/60" aria-hidden="true"/>
          <Plus className="absolute top-[30%] right-[6%] size-4 text-[#65998e] dark:text-teal-400/60" aria-hidden="true"/>
          <img src={import.meta.env.BASE_URL + "carenest-physician.webp"} alt="" fetchPriority="high"
            className="absolute inset-x-0 bottom-0 mx-auto h-full w-full object-contain object-bottom"/>
          {hospitalCount !== undefined && hospitalCount > 0 && (
            <a href="#hospitals" className="absolute bottom-4 left-1 flex max-w-[90%] min-w-0 items-center gap-2 rounded-md border border-white/70 bg-card/95 px-3 py-2 text-sm font-bold shadow-md backdrop-blur-md hover:text-primary focus-visible:ring-2 focus-visible:ring-ring sm:bottom-7 sm:left-4 dark:border-border">
              <Hospital className="size-4 shrink-0 text-primary" aria-hidden="true"/>
              {hospitalCount} {hospitalCount === 1 ? "hospital" : "hospitals"} in the directory
            </a>
          )}
        </div>
      </div>
      <div className="border-t border-teal-900/10 bg-white/60 dark:border-white/10 dark:bg-black/10">
        <div className="landing-container grid min-w-0 grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <a href="#specialties" className="landing-quick-link"><HeartPulse aria-hidden="true"/> Browse specialties</a>
          <a href="#hospitals" className="landing-quick-link"><CalendarDays aria-hidden="true"/> Check doctor schedules</a>
          <Link to={user ? getDashboardPathForRole(user.role) : "/login"} className="landing-quick-link">
            <ClipboardList aria-hidden="true"/> {user ? "Open my dashboard" : "Sign in to your portal"}
          </Link>
        </div>
      </div>
    </section>
  )
}
