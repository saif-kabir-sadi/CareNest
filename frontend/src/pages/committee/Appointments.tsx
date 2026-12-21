import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import api from "@/api/client"
import { statuses, useRecords, type Visit } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { StatusBadge } from "@/components/common/StatusBadge"
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog"
import { QueryState, RecordsTable } from "@/components/clinical/Records"
import { Button } from "@/components/ui/button"
import { Input, NativeSelect } from "@/components/ui/input"
import { TableCell, TableRow } from "@/components/ui/table"

export default function CommitteeAppointments() {
  const [status, setStatus] = useState("")
  const [date, setDate] = useState("")
  const [action, setAction] = useState<{ visit: Visit; status: "CONFIRMED" | "CANCELLED" }>()
  const client = useQueryClient()
  const query = useRecords<Visit>("/committee/appointments", { ...(date && { date }), ...(status && { status }) })
  const confirm = action?.status === "CONFIRMED"
  return <><PageHeader title="Hospital appointments"/>
    <div className="flex flex-wrap gap-3"><Input className="w-auto" type="date" aria-label="Visit date" value={date} onChange={e => setDate(e.target.value)}/>
      <NativeSelect className="w-auto" aria-label="Appointment status" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">All statuses</option>{statuses.map(value => <option key={value}>{value}</option>)}</NativeSelect></div>
    <QueryState query={query} empty={!query.data?.length ? "No matching appointments" : undefined}>
      <RecordsTable columns={["Token","Patient","Doctor","Visit","Status","Actions"]}>{query.data?.map(visit =>
        <TableRow key={visit.id}><TableCell>#{visit.tokenNumber}</TableCell><TableCell>{visit.patientName}</TableCell>
          <TableCell>{visit.doctorName}</TableCell><TableCell>{visit.appointmentDate}<p>{visit.startTime.slice(0,5)}</p></TableCell>
          <TableCell><StatusBadge status={visit.status}/></TableCell><TableCell><div className="flex flex-wrap gap-2">
            {visit.status === "PENDING" && <Button size="sm" onClick={() => setAction({ visit, status: "CONFIRMED" })}>Confirm</Button>}
            {!["CANCELLED","COMPLETED"].includes(visit.status) && <Button size="sm" variant="outline" onClick={() => setAction({ visit, status: "CANCELLED" })}>Cancel</Button>}
          </div></TableCell></TableRow>)}</RecordsTable></QueryState>
    {action && <ConfirmActionDialog open destructive={!confirm} title={confirm ? "Confirm appointment?" : "Cancel appointment?"}
      description={action.visit.patientName + " · " + action.visit.appointmentDate + " · Token #" + action.visit.tokenNumber}
      confirmLabel={confirm ? "Confirm appointment" : "Cancel appointment"} onOpenChange={open => !open && setAction(undefined)}
      onConfirm={async () => {
        await api.patch("/committee/appointments/" + action.visit.id + "/status", { status: action.status })
        void client.invalidateQueries({ queryKey: ["clinical"] })
        void client.invalidateQueries({ queryKey: ["catalog"] })
        toast.success(confirm ? "Appointment confirmed" : "Appointment cancelled")
      }}/>}
  </>
}
