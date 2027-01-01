import { useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"
import { useRecord } from "@/lib/clinical"
import api, { extractErrorMessage } from "@/api/client"
import { ArrowLeft, CalendarDays, MapPin, Phone } from "lucide-react"
import { useDebounce } from "@/hooks/useDebounce"
import { useCatalog, type Doctor, type Hospital, type Page, type Schedule } from "@/lib/catalog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SpotlightCard } from "@/components/effects/ReactBitsEffects"
import { EmptyState } from "@/components/common/CommonKit"
import { BookingDrawer } from "@/components/clinical/BookingDrawer"

function DoctorCard({ doctor }: { doctor: Doctor }) {
  const schedule = useCatalog<Schedule[]>("doctors/" + doctor.id + "/schedules")
  const [booking, setBooking] = useState(false)
  return <SpotlightCard className="flex min-w-0 flex-col gap-4 p-5">
    <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><p className="text-sm font-semibold text-primary">{doctor.specialization}</p>
        <h3 className="break-words text-xl font-bold">{doctor.fullName}</h3>
        <p className="text-sm text-muted-foreground">{doctor.qualification} · {doctor.experienceYears} years of experience</p>
      </div>
      <div><p className="font-bold">৳{doctor.consultationFee.toLocaleString()}</p><p className="text-xs">{doctor.chamberRoom}</p></div>
    </div>
    {doctor.bio && <p className="break-words text-sm">{doctor.bio}</p>}
    <div className="mt-auto border-t pt-3"><h4 className="mb-2 flex items-center gap-2 text-sm font-semibold"><CalendarDays size={16}/>Weekly chamber hours</h4>
      {schedule.isPending && <p role="status">Loading schedule…</p>}
      {schedule.isError && <Button variant="outline" onClick={() => schedule.refetch()}>Retry schedule</Button>}
      {!schedule.data?.length && schedule.isSuccess && <p className="text-sm">No chamber hours posted.</p>}
      <ul className="flex min-w-0 flex-wrap gap-2">{schedule.data?.map(row => <li key={row.id} className="rounded-md bg-secondary px-2 py-1 text-xs">
        <strong>{row.dayOfWeek.slice(0,3)}</strong> {row.startTime.slice(0,5)}–{row.endTime.slice(0,5)}
      </li>)}</ul>
    </div>
    <Button disabled={!schedule.data?.length} onClick={() => setBooking(true)}>Book appointment</Button>
    {booking && <BookingDrawer doctor={doctor} days={schedule.data?.map(s => s.dayOfWeek) ?? []} onClose={() => setBooking(false)}/>}
  </SpotlightCard>
}

function WalkInLabAccess({ hospitalId }: { hospitalId: string }) {
  const path = "/patient/lab-access/" + hospitalId
  const grant = useRecord<{ expiresAt?: string | null }>(path)
  const [pending, setPending] = useState(false)
  const expiresAt = grant.data?.expiresAt
  const active = typeof expiresAt === "string" && Date.parse(expiresAt) > Date.now()

  async function update() {
    setPending(true)
    try {
      if (active) await api.delete(path)
      else await api.put(path)
      await grant.refetch()
    } catch (error) {
      toast.error(extractErrorMessage(error, "Could not update lab access."))
    } finally {
      setPending(false)
    }
  }

  return <section className="space-y-3 rounded-md border bg-card p-4" aria-labelledby="walk-in-lab-access">
    <h2 id="walk-in-lab-access" className="text-lg font-bold">Walk-in lab reports</h2>
    <p className="text-sm text-muted-foreground">
      Allow this hospital's lab staff to find your patient account and upload a report for the next 24 hours.
    </p>
    {active && <p role="status" className="text-sm">Access ends {new Date(expiresAt).toLocaleString()}.</p>}
    {grant.isError ? <Button variant="outline" onClick={() => grant.refetch()}>Retry lab access</Button> :
      <Button variant="outline" disabled={pending || grant.isPending} onClick={() => void update()}>
        {active ? "Revoke lab access" : "Allow lab access for 24 hours"}
      </Button>}
  </section>
}

export default function HospitalDetailPage() {
  const { hospitalId } = useParams()
  const { user } = useAuth()
  const [search, setSearch] = useState("")
  const [filters, setFilters] = useSearchParams()
  const specialization = filters.get("specialty") ?? ""
  const [page, setPage] = useState(0)
  const query = useDebounce(search.trim())
  const path = "hospitals/" + hospitalId
  const hospital = useCatalog<Hospital>(path)
  const specs = useCatalog<string[]>(path + "/specializations")
  const doctors = useCatalog<Page<Doctor>>(path + "/doctors", { search: query, specialization, page, size: 12 })
  if (hospital.isError) return <div className="space-y-5 py-6">
    <Button asChild variant="link" className="px-0"><Link to="/#hospitals"><ArrowLeft/>All hospitals</Link></Button>
    <EmptyState title="Hospital unavailable" actions={<Button onClick={() => hospital.refetch()}>Retry</Button>}/>
  </div>

  return <div className="space-y-5 py-6">
    <Button asChild variant="link" className="px-0"><Link to="/"><ArrowLeft/>All hospitals</Link></Button>
    {hospital.isPending && <p role="status">Loading hospital…</p>}
    {hospital.data && <section className="space-y-3 rounded-md bg-[#102a43] p-6 text-white sm:p-9">
      <div className="flex flex-wrap gap-3 text-sm text-teal-200">{hospital.data.city} · {hospital.data.code}
        {hospital.data.emergencyAvailable && <span className="rounded-full bg-white/10 px-2">24/7 emergency</span>}</div>
      <h1 className="break-words text-3xl font-bold md:text-4xl">{hospital.data.name}</h1>
      <p className="max-w-2xl">{hospital.data.description}</p>
      <div className="flex flex-wrap gap-4 text-sm"><span className="inline-flex gap-1"><MapPin size={16}/>{hospital.data.address}</span>
        <a href={"tel:" + hospital.data.phone} className="inline-flex gap-1"><Phone size={16}/>{hospital.data.phone}</a></div>
    </section>}
    {user?.role === "PATIENT" && hospital.data && hospitalId && <WalkInLabAccess key={hospitalId} hospitalId={hospitalId}/>}
    <section className="grid min-w-0 gap-3 rounded-md border bg-card p-4">
      <h2 className="flex items-center gap-2 text-xl font-bold">Find a doctor {doctors.data && <Badge variant="secondary">{doctors.data.totalElements}</Badge>}</h2>
      <Input aria-label="Search doctors" type="search" placeholder="Search doctors by name" value={search}
        onChange={event => { setSearch(event.target.value); setPage(0) }}/>
      <div className="flex flex-wrap gap-2">{["", ...(specs.data ?? [])].map(name =>
        <Button key={name} size="sm" variant={name === specialization ? "default" : "outline"} aria-pressed={name === specialization}
          onClick={() => { setFilters(name ? { specialty: name } : {}, { replace: true }); setPage(0) }}>{name || "All specialties"}</Button>)}</div>
    </section>
    {doctors.isPending && <p role="status">Loading doctors…</p>}
    {doctors.isError && <EmptyState title="Could not load doctors" actions={<Button onClick={() => doctors.refetch()}>Retry</Button>}/>}
    {doctors.data && !doctors.data.content.length && <EmptyState title="No matching doctors" description="Try another name or specialty."/>}
    <div className="grid min-w-0 gap-4 md:grid-cols-2">{doctors.data?.content.map(doctor => <DoctorCard key={doctor.id} doctor={doctor}/>)}</div>
    {doctors.data && doctors.data.totalPages > 1 && <nav className="flex justify-center gap-3" aria-label="Doctor pages">
      <Button disabled={!page} onClick={() => setPage(page - 1)}>Previous</Button>
      <Button disabled={page + 1 >= doctors.data.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
    </nav>}
  </div>
}
