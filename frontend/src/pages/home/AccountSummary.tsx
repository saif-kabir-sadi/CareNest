import { ArrowRight, Bell, CalendarDays, FileText, FlaskConical } from "lucide-react"
import { Link } from "react-router-dom"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import { navigation, roles } from "@/config/navigation"
import { upcomingVisits, useRecord, useRecords, type Visit } from "@/lib/clinical"
import type { Page } from "@/lib/catalog"
import { StatusBadge } from "@/components/common/StatusBadge"
import { Avatar, AvatarFallback } from "@/components/ui/primitives"
import { Button } from "@/components/ui/button"

function PatientSummary() {
  const visits = useRecords<Visit>("/patient/appointments")
  const prescriptions = useRecord<Page<unknown>>("/patient/prescriptions?size=1")
  const reports = useRecord<Page<unknown>>("/patient/lab-reports?size=1")
  const alerts = useRecord<{ unreadCount: number }>("/notifications/unread-count")
  const next = upcomingVisits(visits.data ?? [])[0]
  const stats = [
    { label: "Prescriptions", value: prescriptions.data?.totalElements, icon: FileText, to: "/patient/prescriptions" },
    { label: "Lab reports", value: reports.data?.totalElements, icon: FlaskConical, to: "/patient/reports" },
    { label: "Unread alerts", value: alerts.data?.unreadCount, icon: Bell, to: "/patient/notifications" },
  ]
  return (
    <div className="grid min-w-0 gap-3 lg:grid-cols-[3fr_4fr]">
      <div className="min-w-0 rounded-md border bg-secondary/40 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="size-4 text-primary" aria-hidden="true"/>
          <h3 className="text-sm font-bold">Next appointment</h3>
          {next && <StatusBadge status={next.status}/>}
        </div>
        {next ? <div className="mt-2 min-w-0">
          <p className="break-words font-semibold">{next.doctorName}</p>
          <p className="text-sm text-muted-foreground">{next.appointmentDate} · {next.startTime.slice(0, 5)} · Token #{next.tokenNumber}</p>
        </div> : <p className="mt-2 text-sm text-muted-foreground">
          {visits.isPending ? "Loading appointments…" : visits.isError ? "Appointments could not load." : "No upcoming appointments."}
        </p>}
        <Link to="/patient/appointments" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">View appointments</Link>
      </div>
      <div className="grid min-w-0 gap-2 sm:grid-cols-3">
        {stats.map(({label, value, icon: Icon, to}) => <Link key={to} to={to} className="flex min-w-0 flex-col gap-2 rounded-md border p-4 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
          <Icon className="size-5 text-primary" aria-hidden="true"/>
          <span className="text-2xl font-bold tabular-nums">{value ?? "—"}</span>
          <span className="text-sm text-muted-foreground">{label}</span>
        </Link>)}
      </div>
    </div>
  )
}

export function AccountSummary() {
  const { user } = useAuth()
  if (!user) return null
  const initials = user.fullName.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("")
  return (
    <section id="your-care" className="scroll-mt-24 space-y-4 rounded-md border bg-card p-5 sm:p-6" aria-labelledby="account-title">
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar><AvatarFallback>{initials}</AvatarFallback></Avatar>
          <div className="min-w-0">
            <h2 id="account-title" className="break-words text-xl font-bold">Welcome, {user.fullName}</h2>
            <p className="break-words text-sm text-muted-foreground">{[roles[user.role], user.hospitalName].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
        <Button asChild variant="outline"><Link to={getDashboardPathForRole(user.role)}>Open dashboard <ArrowRight aria-hidden="true"/></Link></Button>
      </header>
      {user.role === "PATIENT" ? <PatientSummary key={user.id}/> :
        <div className="flex min-w-0 flex-wrap gap-2">{navigation[user.role].slice(0, 4).map(({ label, icon: Icon, to }) => (
          <Button asChild key={to} variant="secondary" size="sm"><Link to={to}><Icon aria-hidden="true"/>{label}</Link></Button>
        ))}</div>}
    </section>
  )
}
