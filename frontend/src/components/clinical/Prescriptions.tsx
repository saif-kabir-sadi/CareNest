import { useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { careFields, download, useRecords, type Rx } from "@/lib/clinical"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState } from "./Records"

export default function Prescriptions() {
  const { user } = useAuth()
  const doctor = user?.role === "DOCTOR"
  const path = doctor ? "/doctor/prescriptions" : "/patient/prescriptions"
  const query = useRecords<Rx>(path)
  const [rx, setRx] = useState<Rx | null>(null)
  const pdf = (item: Rx) => download(path + "/" + item.id + "/pdf", "prescription-" + item.id + ".pdf")
  return <><PageHeader title={doctor ? "Issued prescriptions" : "Prescriptions & care"}/>
    <QueryState query={query} empty={!query.data?.length ? "No prescriptions yet" : undefined}>
      <div className="grid min-w-0 gap-4 md:grid-cols-2">{query.data?.map(item =>
        <article className="grid min-w-0 gap-3 rounded-md border bg-card p-5" key={item.id}>
          <p className="text-xs text-muted-foreground">{item.hospitalName} · {item.appointmentDate}</p>
          <h2 className="font-bold">{doctor ? item.patientName : item.doctorName}</h2><p>{item.diagnosis}</p>
          {item.lifestyleGuidelines && <p className="rounded-md bg-accent p-3 text-sm">{item.lifestyleGuidelines}</p>}
          <div className="flex flex-wrap gap-2"><Button onClick={() => setRx(item)}>View prescription</Button>
            <Button variant="outline" onClick={() => pdf(item)}>Download PDF</Button></div>
        </article>)}</div>
    </QueryState>
    <Dialog open={!!rx} onOpenChange={open => !open && setRx(null)}>{rx && <DialogContent className="max-w-2xl">
      <DialogTitle>Prescription #{rx.id}</DialogTitle>
      <DialogDescription>{rx.hospitalName} · {rx.hospitalAddress} · {rx.hospitalPhone}</DialogDescription>
      <p>{rx.patientName} · {rx.appointmentDate}</p><p>{rx.doctorName} · {rx.doctorSpecialization} · {rx.doctorQualification}</p>
      <strong>{rx.diagnosis}</strong><p>{rx.clinicalNotes}</p>
      <h3 className="font-bold">Medications</h3><ul className="divide-y">{rx.medications.map((med, i) =>
        <li className="py-2" key={i}><strong>{med.name}</strong> · {med.dosage} · {med.frequency} · {med.duration}<p>{med.instruction}</p></li>)}</ul>
      <section className="space-y-2 rounded-md bg-accent p-4"><h3 className="font-bold">What to follow</h3>
        {Object.entries(careFields).map(([key, label]) => {
          const value = rx[key as keyof typeof careFields]
          return value && <p key={key}><strong>{label}</strong> · {value}</p>
        })}
      </section><Button onClick={() => pdf(rx)}>Download PDF</Button>
    </DialogContent>}</Dialog>
  </>
}
