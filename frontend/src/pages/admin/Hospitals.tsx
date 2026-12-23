import { useState } from "react"
import { Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import type { Hospital } from "@/lib/catalog"
import { useRecords } from "@/lib/clinical"
import api, { extractErrorMessage } from "@/api/client"
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog"
import { StatusBadge } from "@/components/common/StatusBadge"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState, RecordsTable } from "@/components/clinical/Records"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input, NativeSelect, Textarea } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"

type ManagedHospital = Hospital & { active: boolean }

const fields = [
  ["name","Hospital name",150], ["code","Hospital code",30], ["address","Address",255],
  ["city","City",80], ["phone","Phone",30], ["email","Email (optional)",254],
] as const

function HospitalForm({ onSaved }: { onSaved: () => void }) {
  const form = useForm({ defaultValues: { name: "", code: "", city: "", phone: "", email: "", address: "",
    description: "", emergencyAvailable: true } })
  return <form className="grid min-w-0 gap-3 sm:grid-cols-2" onSubmit={form.handleSubmit(async values => {
    try { await api.post("/admin/hospitals", values); onSaved() }
    catch (error) { form.setError("root", { message: extractErrorMessage(error, "Could not register hospital.") }) }
  })}>
    {fields.map(([key,label,max]) => <label key={key}>{label}
      <Input required={key !== "email"} maxLength={max} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} {...form.register(key)}/></label>)}
    <label className="col-span-full">Description<Textarea rows={3} {...form.register("description")}/></label>
    <label className="col-span-full flex items-center gap-2"><input type="checkbox" {...form.register("emergencyAvailable")}/>24/7 emergency available</label>
    {form.formState.errors.root && <p className="col-span-full text-sm text-destructive" role="alert">{form.formState.errors.root.message}</p>}
    <Button disabled={form.formState.isSubmitting} className="col-span-full">Register hospital</Button>
  </form>
}

export default function AdminHospitals() {
  const query = useRecords<ManagedHospital>("/admin/hospitals")
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState("all")
  const [selected, setSelected] = useState<ManagedHospital>()
  const client = useQueryClient()
  const hospitals = query.data?.filter(item => (status === "all" || item.active === (status === "active")) &&
    [item.name, item.code, item.city].some(value => value.toLowerCase().includes(search.trim().toLowerCase()))
  )
  return <><PageHeader title="Hospital directory" actions={<Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button>Add hospital</Button></DialogTrigger>
    <DialogContent><DialogTitle>Register a hospital</DialogTitle><DialogDescription>Add a hospital to the CareNest network.</DialogDescription>
      <HospitalForm onSaved={() => {
        void client.invalidateQueries({ queryKey: ["clinical"] })
        void client.invalidateQueries({ queryKey: ["catalog"] })
        setOpen(false)
        toast.success("Hospital registered")
      }}/></DialogContent></Dialog>}/>
    <div className="flex min-w-0 flex-wrap gap-2">
      <Input className="max-w-md" type="search" aria-label="Search hospital directory" placeholder="Search by name, code or city" value={search} onChange={event => setSearch(event.target.value)}/>
      <NativeSelect className="w-auto" aria-label="Hospital status" value={status} onChange={event => setStatus(event.target.value)}>
        <option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
      </NativeSelect>
    </div>
    <QueryState query={query} empty={!hospitals?.length ? "No matching hospitals" : undefined}>
      <RecordsTable columns={["Hospital", "City", "Emergency", "Contact", "Status", "Actions"]}>
        {hospitals?.map(hospital => (
          <TableRow key={hospital.id}>
            <TableCell>
              {hospital.active ? <Button asChild variant="link" className="h-auto whitespace-normal p-0">
                <Link to={"/hospitals/" + hospital.id}>{hospital.name}</Link>
              </Button> : <strong>{hospital.name}</strong>}
              <p>{hospital.code} · {hospital.address}</p>
            </TableCell>
            <TableCell>{hospital.city}</TableCell>
            <TableCell>{hospital.emergencyAvailable ? "24/7" : "—"}</TableCell>
            <TableCell>{hospital.phone}</TableCell>
            <TableCell><StatusBadge status={hospital.active ? "ACTIVE" : "INACTIVE"}/></TableCell>
            <TableCell><div className="flex min-w-0 flex-wrap gap-2">
              {hospital.active && <Button asChild variant="outline" size="sm">
                <Link to={"/admin/committee?hospital=" + hospital.id}>Add account</Link>
              </Button>}
              <Button variant="outline" size="sm" onClick={() => setSelected(hospital)}>
                {hospital.active ? "Deactivate" : "Reactivate"}
              </Button>
            </div></TableCell>
          </TableRow>
        ))}
      </RecordsTable>
    </QueryState>
    {selected && <ConfirmActionDialog open destructive={selected.active}
      title={selected.active ? "Deactivate hospital?" : "Reactivate hospital?"}
      description={selected.active
        ? `${selected.name} will be hidden from the public directory and stop accepting new bookings. Existing visits and records will be kept.`
        : `${selected.name} will return to the public directory and accept new bookings according to its schedules.`}
      confirmLabel={selected.active ? "Deactivate hospital" : "Reactivate hospital"}
      onOpenChange={open => !open && setSelected(undefined)}
      onConfirm={async () => {
        await api.patch("/admin/hospitals/" + selected.id + "/status", { active: !selected.active })
        await Promise.all([
          client.invalidateQueries({ queryKey: ["clinical"] }),
          client.invalidateQueries({ queryKey: ["catalog"] }),
        ])
        toast.success(selected.active ? "Hospital deactivated" : "Hospital reactivated")
      }}/>}
  </>
}
