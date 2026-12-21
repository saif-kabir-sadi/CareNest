import { CalendarClock, CalendarDays, ClipboardList, FlaskConical, Stethoscope, Users } from "lucide-react"
import { CareNestHospitalIllustration } from "@/components/brand/CareNestBrand"
import { MetricStatCard } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { ActivityChart } from "@/components/operations/ActivityChart"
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
