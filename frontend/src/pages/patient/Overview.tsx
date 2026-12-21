import { Link } from "react-router-dom"
import { Bell, CalendarDays, FileText, FlaskConical } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useRecords, useRecord, type Visit } from "@/lib/clinical"
import type { Page } from "@/lib/catalog"
import { MetricStatCard } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { Button } from "@/components/ui/button"

export default function Overview() {
  const { user } = useAuth()
  const visits = useRecords<Visit>("/patient/appointments")
  const rx = useRecord<Page<unknown>>("/patient/prescriptions?size=1")
  const labs = useRecord<Page<unknown>>("/patient/lab-reports?size=1")
  const alerts = useRecord<{ unreadCount: number }>("/notifications/unread-count")
  const upcoming = (visits.data ?? []).filter(v => ["PENDING","CONFIRMED","IN_PROGRESS"].includes(v.status) &&
    new Date(v.appointmentDate + "T" + v.endTime) >= new Date()).sort((a,b) =>
      (a.appointmentDate + a.startTime).localeCompare(b.appointmentDate + b.startTime))
  const cards = [
    { label: "Upcoming visits", icon: CalendarDays, value: upcoming.length, query: visits, path: "appointments" },
    { label: "Prescriptions", icon: FileText, value: rx.data?.totalElements, query: rx, path: "prescriptions" },
    { label: "Lab reports ready", icon: FlaskConical, value: labs.data?.totalElements, query: labs, path: "reports" },
    { label: "Unread alerts", icon: Bell, value: alerts.data?.unreadCount, query: alerts, path: "notifications" },
  ]
  return <><header className="space-y-3 rounded-md bg-[#102a43] p-6 text-white sm:p-9">
    <h1 className="text-3xl font-bold">Welcome, {user?.fullName}</h1><Button asChild><Link to="/">Book a visit</Link></Button></header>
    <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map(card =>
      <QueryState key={card.path} query={card.query}><Link to={"/patient/" + card.path}>
        <MetricStatCard label={card.label} icon={card.icon} value={card.value ?? 0}/></Link></QueryState>)}</div>
    <section className="space-y-3 rounded-md border bg-card p-5"><h2 className="text-xl font-bold">Next appointment</h2>
      <QueryState query={visits} empty={!upcoming.length ? "No upcoming visits" : undefined}>
        {upcoming[0] && <><strong>{upcoming[0].doctorName}</strong><p>{upcoming[0].hospitalName} · {upcoming[0].appointmentDate} · {upcoming[0].startTime.slice(0,5)}</p>
          <Link className="text-primary underline" to="/patient/appointments">View appointments</Link></>}
      </QueryState></section>
  </>
}
