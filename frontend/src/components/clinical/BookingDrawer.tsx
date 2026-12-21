import { useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { useCatalog, type Doctor, type Slot } from "@/lib/catalog"
import api, { extractErrorMessage } from "@/api/client"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input, Label, Textarea } from "@/components/ui/input"

function localDate(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-")
}
const bookingSchema = z.object({
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(date => date >= localDate(new Date()), "Choose today or a later date."),
  startTime: z.string().min(1, "Choose a time slot."),
  symptoms: z.string().trim(),
})

export function BookingDrawer({ doctor, days, onClose }: { doctor: Doctor; days: string[]; onClose: () => void }) {
  const today = new Date()
  const next = new Date(today)
  for (let offset = 0; offset < 7; offset++) {
    next.setDate(today.getDate() + offset)
    if (days.includes(next.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase())) break
  }
  const { user } = useAuth()
  const { pathname } = useLocation()
  const client = useQueryClient()
  const form = useForm({ resolver: zodResolver(bookingSchema), defaultValues: { appointmentDate: localDate(next), startTime: "", symptoms: "" } })
  const [date, selected] = form.watch(["appointmentDate", "startTime"])
  const slots = useCatalog<Slot[]>("doctors/" + doctor.id + "/available-slots", { date }, !!date && date >= localDate(today))
  const busy = form.formState.isSubmitting
  const submit = form.handleSubmit(async values => {
    if (user?.role !== "PATIENT" || !slots.data?.some(slot => slot.available && slot.startTime === values.startTime)) return
    try {
      const { data } = await api.post<{ tokenNumber: number; status: string }>("/patient/appointments", { doctorId: doctor.id, ...values })
      void client.invalidateQueries({ queryKey: ["clinical", user.id] })
      toast.success("Appointment booked", { description: `Token #${data.tokenNumber} � ${data.status}` })
      void client.invalidateQueries({ queryKey: ["catalog", "doctors/" + doctor.id + "/available-slots"] })
      void client.invalidateQueries({ queryKey: ["notifications", user.id] })
      onClose()
    } catch (error) {
      form.setError("root", { message: extractErrorMessage(error, "Could not book this appointment.") })
      form.setValue("startTime", "")
      void slots.refetch()
    }
  })
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose() }}>
    <DialogContent><DialogTitle className="pr-8">Book appointment</DialogTitle>
      <DialogDescription>{doctor.fullName} � {doctor.specialization}</DialogDescription>
      <form onSubmit={submit} className="grid gap-4">
        <fieldset disabled={busy} className="grid min-w-0 gap-4">
          <div className="grid gap-1"><Label htmlFor="visit-date">Visit date</Label>
            <Input id="visit-date" type="date" min={localDate(today)} {...form.register("appointmentDate", {
              onChange: () => { form.setValue("startTime", ""); form.clearErrors() },
            })}/></div>
          <fieldset className="min-w-0"><legend className="mb-2 text-sm font-semibold">Available times</legend>
            {slots.isLoading && <p role="status">Checking availability.</p>}
            {slots.isError && <Button type="button" variant="outline" onClick={() => slots.refetch()}>Retry availability</Button>}
            {slots.data?.length === 0 && <p className="text-sm text-muted-foreground">No slots on this date. Choose another day.</p>}
            <div className="flex max-h-48 min-w-0 flex-wrap gap-2 overflow-y-auto p-1">
              {slots.data?.map(slot => <Button key={slot.startTime} type="button" size="sm"
                variant={selected === slot.startTime ? "default" : "outline"} aria-pressed={selected === slot.startTime}
                disabled={!slot.available} onClick={() => form.setValue("startTime", slot.startTime, { shouldValidate: true })}>
                {slot.startTime.slice(0,5)}-{slot.endTime.slice(0,5)} � {slot.available ? (slot.capacity - slot.bookedCount) + " left" : "Unavailable"}
              </Button>)}
            </div>
          </fieldset>
          {user?.role === "PATIENT" && <div><Label htmlFor="visit-reason">Reason for visit (optional)</Label>
            <Textarea id="visit-reason" {...form.register("symptoms")} /></div>}
        </fieldset>
        {Object.entries(form.formState.errors).map(([key, err]) => <p key={key} className="text-sm text-destructive" role="alert">{err.message}</p>)}
        {!user ? <Button asChild><Link to="/login" state={{ returnTo: pathname }}>Sign in to book</Link></Button> :
          user.role === "PATIENT" ? <Button disabled={busy || !slots.data?.some(s => s.available && s.startTime === selected)}>
            {busy ? "Booking." : "Confirm booking"}</Button> : <p>Use a patient account to book an appointment.</p>}
      </form>
    </DialogContent>
  </Dialog>
}
