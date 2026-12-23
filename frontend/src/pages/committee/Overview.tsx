import { Link } from "react-router-dom"
import { ArrowRight, CalendarClock, CalendarDays, ClipboardList, FlaskConical, Stethoscope, Users } from "lucide-react"
import { CareNestHospitalIllustration } from "@/components/brand/CareNestBrand"
import { MetricStatCard } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { ActivityChart } from "@/components/operations/ActivityChart"
import { Button } from "@/components/ui/button"
import { useRecord } from "@/lib/clinical"

interface OverviewData {
  hospitalName: string; activeDoctors: number; activeLabAssistants: number
  activeScheduleBlocks: number; todayAppointments: number; pendingAppointments: number; totalLabReports: number
}

export default function CommitteeOverview() {
  const query = useRecord<OverviewData>("/committee/overview")
  const overview = query.data
  return <>
    <header className="grid min-w-0 items-center gap-4 rounded-md bg-[#102a43] p-6 text-white sm:grid-cols-[2fr_1fr] sm:p-8">
      <div><p className="text-sm text-teal-200">Hospital committee</p><h1 className="mt-2 text-3xl font-bold">{overview?.hospitalName ?? "Hospital overview"}</h1></div>
      <CareNestHospitalIllustration variant="dark" className="hidden sm:block" />
    </header>
    <section aria-labelledby="committee-create-accounts" className="min-w-0 space-y-3">
      <h2 id="committee-create-accounts" className="text-xl font-bold">Create staff accounts</h2>
      <div className="grid min-w-0 gap-3 md:grid-cols-2">
        {[
          { title: "Doctor", icon: Stethoscope, description: "Create a login and doctor profile for your hospital.", to: "/committee/doctors?create=1" },
          { title: "Lab assistant", icon: FlaskConical, description: "Give lab staff access to upload and manage hospital reports.", to: "/committee/lab?create=1" },
        ].map(({ title, icon: Icon, description, to }) => (
          <article key={to} className="flex min-w-0 flex-col items-start gap-3 rounded-md border bg-card p-4 sm:p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
              <Icon size={20} aria-hidden="true"/>
            </span>
            <div className="min-w-0"><h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p></div>
            <Button asChild variant="outline" size="sm" className="mt-auto">
              <Link to={to}>Create {title.toLowerCase()} account <ArrowRight aria-hidden="true"/></Link>
            </Button>
          </article>
        ))}
      </div>
    </section>
    <QueryState query={query}>{overview && <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <MetricStatCard label="Active doctors" value={overview.activeDoctors} icon={Stethoscope}/>
      <MetricStatCard label="Lab assistants" value={overview.activeLabAssistants} icon={Users}/>
      <MetricStatCard label="Chamber schedule blocks" value={overview.activeScheduleBlocks} icon={CalendarClock}/>
      <MetricStatCard label="Today's appointments" value={overview.todayAppointments} icon={CalendarDays}/>
      <MetricStatCard label="Pending appointments" value={overview.pendingAppointments} icon={ClipboardList}/>
      <MetricStatCard label="Lab reports" value={overview.totalLabReports} icon={FlaskConical}/>
    </div>}</QueryState>
    <ActivityChart scope="committee"/>
  </>
}
