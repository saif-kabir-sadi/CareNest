import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { ArrowLeft, Building2, CalendarDays, CheckCircle2, FlaskConical, MapPin, ShieldCheck, Stethoscope, UserRoundPlus } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import api from "@/api/client"
import { useRecords } from "@/lib/clinical"
import type { Hospital } from "@/lib/catalog"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { StaffForm, type Staff } from "@/components/operations/StaffForm"
import { Badge } from "@/components/ui/badge"
import { Label, NativeSelect } from "@/components/ui/input"

type CreatedAccount = { fullName: string; email: string; hospitalName: string }

const permissions = [
  { icon: CalendarDays, title: "Appointments", description: "Review and update visits at the assigned hospital." },
  { icon: Stethoscope, title: "Doctors & schedules", description: "Set up doctor accounts and manage chamber hours." },
  { icon: FlaskConical, title: "Lab operations", description: "Provision lab assistants and audit uploaded reports." },
]

export default function AdminCommittee() {
  const query = useRecords<Hospital>("/public/hospitals")
  const [params, setParams] = useSearchParams()
  const [created, setCreated] = useState<CreatedAccount>()
  const hospitalId = params.get("hospital") ?? ""
  const selected = query.data?.find(item => String(item.id) === hospitalId)
  const createAccount = useMutation({
    mutationFn: async ({ id, values }: { id: number; values: Staff }) => {
      const response = await api.post<CreatedAccount>("/admin/hospitals/" + id + "/committee", values)
      return response.data
    },
  })

  return (
    <>
      <PageHeader title="Committee accounts" description="Create a staff account and assign it to an active hospital."
        actions={<Link to="/admin/hospitals" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true"/> Hospital directory
        </Link>}/>
      <QueryState query={query} empty={!query.data?.length ? "Register or reactivate a hospital before creating an account" : undefined}>
        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="grid min-w-0 gap-4">
            {created && <div role="status" className="flex min-w-0 items-start gap-3 rounded-md border border-primary/25 bg-accent p-4 text-accent-foreground">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0" aria-hidden="true"/>
              <div className="min-w-0"><p className="font-bold">Committee account created</p>
                <p className="mt-1 break-words text-sm">{created.fullName} · {created.email}</p>
                <p className="break-words text-sm">{created.hospitalName}</p>
              </div>
            </div>}
            <section className="min-w-0 rounded-md border bg-card p-4 shadow-sm sm:p-6" aria-labelledby="hospital-heading">
              <div className="mb-4 flex min-w-0 items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><Building2 size={20} aria-hidden="true"/></div>
                <div className="min-w-0"><h2 id="hospital-heading" className="font-bold">Assign a hospital</h2>
                  <p className="text-sm text-muted-foreground">The account can manage the hospital selected here.</p>
                </div>
              </div>
              <Label htmlFor="committee-hospital">Hospital</Label>
              <NativeSelect id="committee-hospital" className="mt-1.5 h-11" value={selected ? hospitalId : ""} disabled={createAccount.isPending}
                onChange={event => {
                  setParams(event.target.value ? { hospital: event.target.value } : {}, { replace: true })
                  setCreated(undefined)
                }}>
                <option value="">Select hospital</option>
                {query.data?.map(item => <option value={item.id} key={item.id}>{item.name} · {item.city}</option>)}
              </NativeSelect>
              {hospitalId && !selected && <p role="status" className="mt-2 text-sm text-destructive">This hospital is unavailable. Choose an active hospital.</p>}
              {selected && <p className="mt-3 flex min-w-0 items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true"/><span className="min-w-0 break-words">{selected.code} · {selected.address}</span>
              </p>}
            </section>
            <section className="min-w-0 rounded-md border bg-card p-4 shadow-sm sm:p-6" aria-labelledby="staff-heading">
              <div className="mb-4 flex min-w-0 items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><UserRoundPlus size={20} aria-hidden="true"/></div>
                <h2 id="staff-heading" className="font-bold">Account details</h2>
              </div>
              {selected ? <StaffForm key={selected.id} columns action="Create committee account" submit={async values => {
                setCreated(undefined)
                const result = await createAccount.mutateAsync({ id: selected.id, values })
                setCreated(result)
                toast.success("Committee account created")
              }}/> : <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">Select a hospital to enter the staff member's details.</p>}
            </section>
          </div>
          <aside className="min-w-0 rounded-md border bg-secondary/50 p-4 sm:p-5">
            <ShieldCheck className="mb-3 size-6 text-primary" aria-hidden="true"/>
            <h2 className="text-lg font-bold">Committee access</h2>
            <Badge className="mt-2" variant="secondary">Hospital Committee</Badge>
            <ul className="mt-4 grid gap-3">
              {permissions.map(({ icon: Icon, title, description }) => <li key={title} className="flex min-w-0 items-start gap-2.5">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true"/>
                <div className="min-w-0"><p className="text-sm font-semibold">{title}</p><p className="text-xs leading-relaxed text-muted-foreground">{description}</p></div>
              </li>)}
            </ul>
          </aside>
        </div>
      </QueryState>
    </>
  )
}
