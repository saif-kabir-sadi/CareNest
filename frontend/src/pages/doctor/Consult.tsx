import { Link, useParams, useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import api, { extractErrorMessage } from "@/api/client"
import { useRecord, careFields, type Visit, type Rx, type Report } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { ReportTable } from "@/components/clinical/ReportTable"
import { QueryState } from "@/components/clinical/Records"
import { Input, Textarea } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

type Summary = { appointment: Visit; labReports: Report[]; pastPrescriptions: Rx[]
  patientProfile: { fullName: string; bloodGroup: string; allergies: string; chronicConditions: string } }
const required = z.string().trim().min(1, "Complete each required field.")
const schema = z.object({
  diagnosis: required, clinicalNotes: z.string(), lifestyleGuidelines: z.string(), dietaryAdvice: z.string(),
  precautions: z.string(), recommendedTests: z.string(), followUpDate: z.string(),
  medications: z.array(z.object({name: required, dosage: required, frequency: required, duration: required, instruction: z.string()})).min(1),
})
const blank = { name: "", dosage: "", frequency: "", duration: "", instruction: "" }
function PrescriptionForm({ id }: { id: number }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const form = useForm({ resolver: zodResolver(schema), defaultValues: {
    diagnosis: "", clinicalNotes: "", lifestyleGuidelines: "", dietaryAdvice: "", precautions: "", recommendedTests: "", followUpDate: "", medications: [blank],
  } })
  const meds = useFieldArray({ control: form.control, name: "medications" })
  return <form className="grid min-w-0 content-start gap-4 rounded-md border bg-card p-5" onSubmit={form.handleSubmit(async values => {
    try {
      await api.post("/doctor/appointments/" + id + "/prescription", { ...values, followUpDate: values.followUpDate || null })
      void client.invalidateQueries({ queryKey: ["clinical"] })
      toast.success("Prescription shared with patient")
      navigate("/doctor/prescriptions")
    } catch (err) { form.setError("root", { message: extractErrorMessage(err, "Could not share prescription") }) }
  })}><h2 className="text-xl font-bold">Write prescription</h2>
    <label>Diagnosis<Input required {...form.register("diagnosis")}/></label>
    <label>Clinical notes<Textarea {...form.register("clinicalNotes")}/></label>
    <h3 className="font-bold">Medications</h3>{meds.fields.map((row,index) =>
      <fieldset className="grid min-w-0 gap-2 rounded-md border p-3 sm:grid-cols-2" key={row.id}><legend>Medication {index + 1}</legend>
        {(Object.keys(blank) as (keyof typeof blank)[]).map(key => <label className="capitalize" key={key}>{key}
          <Input required={key !== "instruction"} {...form.register(`medications.${index}.${key}` as const)}/></label>)}
        {meds.fields.length > 1 && <Button type="button" variant="outline" onClick={() => meds.remove(index)}>Remove medicine</Button>}</fieldset>)}
    <Button type="button" variant="outline" onClick={() => meds.append(blank)}>Add medicine</Button>
    <section className="grid gap-3 rounded-md bg-accent p-4"><h3 className="font-bold">Care guidelines</h3>
      {(Object.keys(careFields) as (keyof typeof careFields)[]).map(key => <label key={key}>{careFields[key]}
        {key === "followUpDate" ? <Input type="date" {...form.register(key)}/> : <Textarea rows={2} {...form.register(key)}/>}</label>)}</section>
    {Object.keys(form.formState.errors).length > 0 && <p role="alert">{form.formState.errors.root?.message || "Check the diagnosis and medication fields."}</p>}
    <Button disabled={form.formState.isSubmitting}>Share prescription</Button></form>
}
export default function Consult() {
  const { id } = useParams()
  const query = useRecord<Summary>("/doctor/appointments/" + id + "/patient-summary")
  const summary = query.data
  return <><Link to="/doctor" className="text-primary underline">Back to queue</Link>
    <PageHeader title={summary ? "Consultation · " + summary.patientProfile.fullName : "Consultation"}/>
    <QueryState query={query}>{summary && <div className="grid min-w-0 items-start gap-4 xl:grid-cols-2">
      <section className="grid min-w-0 gap-4 rounded-md border bg-card p-5"><h2 className="text-xl font-bold">Patient history</h2>
        <p>Token #{summary.appointment.tokenNumber} · {summary.appointment.appointmentDate}</p>
        <p>Blood group · {summary.patientProfile.bloodGroup || "Not recorded"}</p>
        <p className="rounded-md border border-destructive/40 p-3"><strong>Allergies</strong> · {summary.patientProfile.allergies || "Not recorded"}</p>
        <p>Chronic conditions · {summary.patientProfile.chronicConditions || "Not recorded"}</p>
        <p>Reported symptoms · {summary.appointment.symptoms || "Not recorded"}</p>
        <h3 className="font-bold">Lab reports</h3><ReportTable role="doctor" reports={summary.labReports}/>
        <h3 className="font-bold">Prescription history</h3>{summary.pastPrescriptions.map(rx => <p key={rx.id}>{rx.appointmentDate} · {rx.diagnosis}</p>)}
      </section>
      {!summary.appointment.hasPrescription && summary.appointment.status !== "CANCELLED" ?
        <PrescriptionForm key={id} id={summary.appointment.id}/> : <p className="rounded-md border bg-card p-5">
          {summary.appointment.hasPrescription ? "Prescription already issued." : "Appointment cancelled."}</p>}
    </div>}</QueryState></>
}
