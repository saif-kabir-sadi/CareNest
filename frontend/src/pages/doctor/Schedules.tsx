import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"
import api, { extractErrorMessage } from "@/api/client"
import { useRecord } from "@/lib/clinical"
import type { Schedule } from "@/lib/catalog"
import { PageHeader } from "@/components/common/CommonKit"
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog"
import { QueryState } from "@/components/clinical/Records"
import { Input, NativeSelect } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const days = ["SATURDAY","SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY"]
interface Block extends Schedule { slotDurationMinutes: number; maxPatientsPerSlot: number }
export default function Schedules() {
  const query = useRecord<Block[]>("/doctor/schedules")
  const client = useQueryClient()
  const [remove, setRemove] = useState<Block | null>(null)
  const form = useForm({ defaultValues: {dayOfWeek:"MONDAY", startTime:"09:00", endTime:"12:00", slotDurationMinutes:20, maxPatientsPerSlot:2} })
  async function refresh() {
    await Promise.all(["catalog","clinical"].map(key => client.invalidateQueries({ queryKey: [key] })))
  }
  return <><PageHeader title="Chamber schedules"/>
    <form className="grid min-w-0 gap-3 rounded-md border bg-card p-5 sm:grid-cols-2" onSubmit={form.handleSubmit(async values => {
      if (values.endTime <= values.startTime) { toast.error("End time must be after start time."); return }
      try { await api.post("/doctor/schedules", values); await refresh(); toast.success("Schedule added") }
      catch (err) { toast.error(extractErrorMessage(err, "Schedule could not be saved")) }
    })}><h2 className="col-span-full font-bold">Add chamber hours</h2>
      <label>Day<NativeSelect {...form.register("dayOfWeek")}>{days.map(day => <option key={day}>{day}</option>)}</NativeSelect></label>
      <label>Start time<Input required type="time" {...form.register("startTime")}/></label>
      <label>End time<Input required type="time" {...form.register("endTime")}/></label>
      <label>Minutes per slot<Input type="number" min={10} max={120} required {...form.register("slotDurationMinutes",{valueAsNumber:true})}/></label>
      <label>Patients per slot<Input type="number" min={1} max={10} required {...form.register("maxPatientsPerSlot",{valueAsNumber:true})}/></label>
      <Button className="self-end" disabled={form.formState.isSubmitting}>Add schedule</Button>
    </form>
    <QueryState query={query} empty={!query.data?.length ? "No chamber hours posted" : undefined}>
      <div className="grid min-w-0 gap-3 md:grid-cols-2">{days.map(day => {
        const blocks = query.data?.filter(row => row.dayOfWeek === day)
        return blocks?.length ? <section className="rounded-md border bg-card p-4" key={day}>
          <h2 className="text-sm font-bold text-primary">{day}</h2>{blocks.map(row =>
            <div key={row.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b py-3 last:border-0">
              <div><strong>{row.startTime.slice(0,5)}–{row.endTime.slice(0,5)}</strong><p className="text-sm">{row.slotDurationMinutes} minutes · {row.maxPatientsPerSlot} per slot</p></div>
              <Button variant="outline" size="sm" onClick={() => setRemove(row)}>Remove</Button></div>)}</section> : null
      })}</div></QueryState>
    {remove && <ConfirmActionDialog open destructive title="Remove chamber hours?" description={remove.dayOfWeek + " · " + remove.startTime.slice(0,5)}
      confirmLabel="Remove schedule" onOpenChange={open => !open && setRemove(null)} onConfirm={async () => {
        await api.delete("/doctor/schedules/" + remove.id); await refresh(); toast.success("Schedule removed")
      }}/>}</>
}
