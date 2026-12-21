import { useState } from "react"
import { Link } from "react-router-dom"
import { statuses, useRecords, useRecord, type Visit } from "@/lib/clinical"
import type { Doctor } from "@/lib/catalog"
import { PageHeader } from "@/components/common/CommonKit"
import { StatusBadge } from "@/components/common/StatusBadge"
import { RecordsTable, QueryState } from "@/components/clinical/Records"
import { Input, NativeSelect } from "@/components/ui/input"
import { TableCell, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"

export default function Queue() {
  const [date, setDate] = useState("")
  const [status, setStatus] = useState("")
  const params: Record<string,string> = {}
  if (date) params.date = date
  if (status) params.status = status
  const profile = useRecord<Doctor>("/doctor/profile")
  const visits = useRecords<Visit>("/doctor/appointments", params)
  return <><PageHeader title="Patient queue" description={profile.data && [profile.data.fullName, profile.data.specialization, profile.data.qualification, profile.data.chamberRoom].filter(Boolean).join(" · ")}/>
    <div className="flex min-w-0 flex-wrap gap-2"><Input className="w-auto" type="date" aria-label="Visit date" value={date} onChange={e => setDate(e.target.value)}/>
      <NativeSelect className="w-auto" aria-label="Visit status" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</NativeSelect>
      <Button variant="outline" onClick={() => { setDate(""); setStatus("") }}>Clear filters</Button></div>
    <QueryState query={visits} empty={!visits.data?.length ? "No matching visits" : undefined}>
      <RecordsTable columns={["Token", "Patient", "Visit", "Symptoms", "Status", "Consultation"]}>{visits.data?.map(v =>
        <TableRow key={v.id}><TableCell>#{v.tokenNumber}</TableCell><TableCell><strong>{v.patientName}</strong><p>{v.patientEmail}</p></TableCell>
          <TableCell>{v.appointmentDate}<p>{v.startTime.slice(0,5)}–{v.endTime.slice(0,5)}</p></TableCell><TableCell>{v.symptoms || "—"}</TableCell>
          <TableCell><StatusBadge status={v.status}/></TableCell><TableCell><Button asChild size="sm"><Link to={"/doctor/consult/" + v.id}>
            {v.hasPrescription || v.status === "CANCELLED" ? "View summary" : "Consult & prescribe"}</Link></Button></TableCell></TableRow>)}</RecordsTable>
    </QueryState></>
}
