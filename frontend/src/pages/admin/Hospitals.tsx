import { useState } from "react"
import { Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import type { Hospital } from "@/lib/catalog"
import { useRecords } from "@/lib/clinical"
import api, { extractErrorMessage } from "@/api/client"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState, RecordsTable } from "@/components/clinical/Records"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input, Textarea } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"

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
  const query = useRecords<Hospital>("/public/hospitals")
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const client = useQueryClient()
  const hospitals = query.data?.filter(item => [item.name,item.code,item.city].some(value =>
    value.toLowerCase().includes(search.trim().toLowerCase())))
  return <><PageHeader title="Hospital directory" actions={<Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button>Add hospital</Button></DialogTrigger>
    <DialogContent><DialogTitle>Register a hospital</DialogTitle><DialogDescription>Add a hospital to the CareNest network.</DialogDescription>
      <HospitalForm onSaved={() => {
        void client.invalidateQueries({ queryKey: ["clinical"] })
        void client.invalidateQueries({ queryKey: ["catalog"] })
        setOpen(false)
        toast.success("Hospital registered")
      }}/></DialogContent></Dialog>}/>
    <Input className="max-w-md" type="search" aria-label="Search hospital directory" placeholder="Search by name, code or city" value={search} onChange={e => setSearch(e.target.value)}/>
    <QueryState query={query} empty={!hospitals?.length ? "No matching hospitals" : undefined}>
      <RecordsTable columns={["Hospital","City","Emergency","Contact","Committee"]}>{hospitals?.map(hospital =>
        <TableRow key={hospital.id}><TableCell><Button asChild variant="link" className="h-auto whitespace-normal p-0">
          <Link to={"/hospitals/" + hospital.id}>{hospital.name}</Link></Button><p>{hospital.code} · {hospital.address}</p></TableCell>
          <TableCell>{hospital.city}</TableCell><TableCell>{hospital.emergencyAvailable ? "24/7" : "—"}</TableCell>
          <TableCell>{hospital.phone}</TableCell>
          <TableCell><Button asChild variant="outline" size="sm"><Link to={"/admin/committee?hospital=" + hospital.id}>Add account</Link></Button></TableCell></TableRow>)}</RecordsTable>
    </QueryState></>
}
