import { useState } from "react"
import { Link } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import api from "@/api/client"
import { statuses, useRecords, type Visit } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog"
import { StatusBadge } from "@/components/common/StatusBadge"
import { QueryState, RecordsTable } from "@/components/clinical/Records"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { NativeSelect } from "@/components/ui/input"
import { TableCell, TableRow } from "@/components/ui/table"

export default function Appointments() {
  const query = useRecords<Visit>("/patient/appointments")
  const client = useQueryClient()
  const [status, setStatus] = useState("")
  const [cancel, setCancel] = useState<Visit | null>(null)
  const visits = query.data?.filter(v => !status || v.status === status)
  return <><PageHeader title="Appointments" actions={<Button asChild><Link to="/">Book a visit</Link></Button>}/>
    <NativeSelect aria-label="Filter by status" className="max-w-xs" value={status} onChange={e => setStatus(e.target.value)}>
      <option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</NativeSelect>
    <QueryState query={query} empty={!visits?.length ? "No matching appointments" : undefined}>
      <RecordsTable columns={["Token", "Doctor & hospital", "Visit", "Status", "Actions"]}>{visits?.map(v =>
        <TableRow key={v.id}><TableCell><Badge>#{v.tokenNumber}</Badge></TableCell><TableCell><strong>{v.doctorName}</strong>
          <p>{v.hospitalName} · {v.specialization}</p></TableCell><TableCell>{v.appointmentDate}<p>{v.startTime.slice(0,5)}–{v.endTime.slice(0,5)}</p></TableCell>
          <TableCell><StatusBadge status={v.status}/></TableCell><TableCell>{["PENDING","CONFIRMED"].includes(v.status) &&
            <Button variant="outline" onClick={() => setCancel(v)}>Cancel</Button>}
            {v.hasPrescription && <Button asChild variant="link"><Link to="/patient/prescriptions">View Rx</Link></Button>}</TableCell>
        </TableRow>)}</RecordsTable>
    </QueryState>
    {cancel && <ConfirmActionDialog open destructive onOpenChange={open => !open && setCancel(null)} title="Cancel this appointment?"
      description={cancel.doctorName + " · " + cancel.appointmentDate + " · Token #" + cancel.tokenNumber} confirmLabel="Cancel appointment"
      onConfirm={async () => {
        await api.patch("/patient/appointments/" + cancel.id + "/cancel")
        await client.invalidateQueries({ queryKey: ["clinical"] })
        void client.invalidateQueries({ queryKey: ["catalog"] })
        toast.success("Appointment cancelled")
      }}/>}
  </>
}
