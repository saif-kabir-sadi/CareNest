import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import api, { extractErrorMessage } from "@/api/client"
import type { Doctor } from "@/lib/catalog"
import { useRecords } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog"
import { StatusBadge } from "@/components/common/StatusBadge"
import { QueryState, RecordsTable } from "@/components/clinical/Records"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input, NativeSelect } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"

interface DoctorRecord extends Doctor { active: boolean; email: string }
const doctorsPath = "/committee/doctors"
const doctorFields = [
  ["fullName","Full name",120,true], ["email","Email",254,true], ["password","Password",100,true],
  ["phone","Phone",30,false], ["specialization","Specialty",100,true], ["qualification","Qualification",150,false],
  ["licenseNumber","License number",60,false], ["chamberRoom","Chamber room",40,false],
] as const
const days = ["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"]

function DoctorForm({ onSaved }: { onSaved: () => void }) {
  const form = useForm({ defaultValues: { fullName: "", email: "", password: "", phone: "", specialization: "",
    qualification: "", licenseNumber: "", chamberRoom: "", experienceYears: 0, consultationFee: 0 } })
  return <form className="grid gap-3 sm:grid-cols-2" onSubmit={form.handleSubmit(async values => {
    try { await api.post(doctorsPath, values); onSaved() }
    catch (error) { form.setError("root", { message: extractErrorMessage(error, "Could not add doctor.") }) }
  })}>
    {doctorFields.map(([key, label, max, required]) => <label key={key}>{label}
      <Input type={key === "email" || key === "password" ? key : "text"}
        autoComplete={key === "password" ? "new-password" : undefined} required={required} maxLength={max}
        minLength={key === "password" ? 6 : undefined} {...form.register(key)}/></label>)}
    <label>Years of experience<Input required type="number" min={0} {...form.register("experienceYears", { valueAsNumber: true })}/></label>
    <label>Consultation fee (BDT)<Input required type="number" min={0} step="0.01" {...form.register("consultationFee", { valueAsNumber: true })}/></label>
    {form.formState.errors.root && <p className="col-span-full text-sm text-destructive" role="alert">{form.formState.errors.root.message}</p>}
    <Button className="col-span-full" disabled={form.formState.isSubmitting}>Create doctor account</Button>
  </form>
}

function ScheduleForm({ doctor, onSaved }: { doctor: DoctorRecord; onSaved: () => void }) {
  const form = useForm({ defaultValues: { dayOfWeek: "MONDAY", startTime: "09:00", endTime: "12:00", slotDurationMinutes: 20, maxPatientsPerSlot: 2 } })
  return <form className="grid gap-3 sm:grid-cols-2" onSubmit={form.handleSubmit(async values => {
    if (values.startTime >= values.endTime) {
      form.setError("root", { message: "End time must be after start time." })
      return
    }
    try { await api.post(doctorsPath + "/" + doctor.id + "/schedules", values); onSaved() }
    catch (error) { form.setError("root", { message: extractErrorMessage(error, "Could not assign schedule.") }) }
  })}>
    <label className="col-span-full">Day<NativeSelect {...form.register("dayOfWeek")}>{days.map(day => <option key={day}>{day}</option>)}</NativeSelect></label>
    <label>Start time<Input required type="time" {...form.register("startTime")}/></label>
    <label>End time<Input required type="time" {...form.register("endTime")}/></label>
    <label>Minutes per slot<Input required type="number" min={10} max={120} {...form.register("slotDurationMinutes", { valueAsNumber: true })}/></label>
    <label>Patients per slot<Input required type="number" min={1} max={10} {...form.register("maxPatientsPerSlot", { valueAsNumber: true })}/></label>
    {form.formState.errors.root && <p className="col-span-full text-sm text-destructive" role="alert">{form.formState.errors.root.message}</p>}
    <Button className="col-span-full" disabled={form.formState.isSubmitting}>Save schedule</Button>
  </form>
}

export default function CommitteeDoctors() {
  const doctors = useRecords<DoctorRecord>(doctorsPath)
  const client = useQueryClient()
  const [params, setParams] = useSearchParams()
  const creating = params.get("create") === "1"
  function setCreating(open: boolean) {
    const next = new URLSearchParams(params)
    if (open) next.set("create", "1")
    else next.delete("create")
    setParams(next, { replace: true })
  }
  const [schedule, setSchedule] = useState<DoctorRecord>()
  const [toggle, setToggle] = useState<DoctorRecord>()
  function refresh(message: string) {
    void client.invalidateQueries({ queryKey: ["clinical"] })
    void client.invalidateQueries({ queryKey: ["catalog"] })
    toast.success(message)
  }
  return <><PageHeader title="Doctors & schedules" actions={<Dialog open={creating} onOpenChange={setCreating}>
    <DialogTrigger asChild><Button>Create doctor account</Button></DialogTrigger>
    <DialogContent><DialogTitle>Create doctor account</DialogTitle><DialogDescription>Create a doctor account for this hospital.</DialogDescription>
      <DoctorForm onSaved={() => { setCreating(false); refresh("Doctor account created") }}/></DialogContent></Dialog>}/>
    <QueryState query={doctors} empty={!doctors.data?.length ? "No doctors registered" : undefined}>
      <RecordsTable columns={["Doctor","Specialty","Fee","Status","Actions"]}>{doctors.data?.map(item =>
        <TableRow key={item.id}><TableCell><strong>{item.fullName}</strong><p>{item.email}</p></TableCell>
          <TableCell>{item.specialization}</TableCell><TableCell>?{item.consultationFee}</TableCell>
          <TableCell><StatusBadge status={item.active ? "ACTIVE" : "INACTIVE"}/></TableCell>
          <TableCell><div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" disabled={!item.active} onClick={() => setSchedule(item)}>Assign schedule</Button>
            <Button size="sm" variant="outline" onClick={() => setToggle(item)}>{item.active ? "Deactivate" : "Activate"}</Button>
          </div></TableCell></TableRow>)}</RecordsTable>
    </QueryState>
    <Dialog open={!!schedule} onOpenChange={open => !open && setSchedule(undefined)}>{schedule && <DialogContent>
      <DialogTitle>Assign chamber schedule</DialogTitle><DialogDescription>{schedule.fullName}</DialogDescription>
      <ScheduleForm key={schedule.id} doctor={schedule} onSaved={() => { setSchedule(undefined); refresh("Schedule assigned") }}/>
    </DialogContent>}</Dialog>
    {toggle && <ConfirmActionDialog open destructive={toggle.active} title={toggle.active ? "Deactivate doctor?" : "Activate doctor?"}
      description={toggle.fullName} confirmLabel={toggle.active ? "Deactivate doctor" : "Activate doctor"}
      onOpenChange={open => !open && setToggle(undefined)} onConfirm={async () => {
        await api.patch(doctorsPath + "/" + toggle.id + "/status", { active: !toggle.active })
        refresh(toggle.active ? "Doctor deactivated" : "Doctor activated")
      }}/>}
  </>
}
