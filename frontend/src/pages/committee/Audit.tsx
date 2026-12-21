import { useState } from "react"
import { useRecords, type Report } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { StatusBadge } from "@/components/common/StatusBadge"
import { QueryState, RecordsTable } from "@/components/clinical/Records"
import { Input } from "@/components/ui/input"
import { TableCell, TableRow } from "@/components/ui/table"

interface AuditReport extends Report { patientName: string; uploadedByName: string; uploadedAt: string }
export default function ReportAudit() {
  const [search, setSearch] = useState("")
  const reports = useRecords<AuditReport>("/committee/lab-reports")
  const matches = reports.data?.filter(item => [item.testName, item.patientName, item.uploadedByName, item.statusFlag]
    .some(value => value?.toLowerCase().includes(search.trim().toLowerCase())))
  return <><PageHeader title="Lab report audit"/>
    <Input className="max-w-md" type="search" aria-label="Search report audit" placeholder="Search test, patient, uploader or status" value={search} onChange={e => setSearch(e.target.value)}/>
    <QueryState query={reports} empty={!matches?.length ? "No matching reports" : undefined}>
      <RecordsTable columns={["Test","Patient","Uploaded by","Uploaded","Status"]}>{matches?.map(item =>
        <TableRow key={item.id}><TableCell>{item.testName}<p>{item.testCategory}</p></TableCell><TableCell>{item.patientName}</TableCell>
          <TableCell>{item.uploadedByName}</TableCell><TableCell>{new Date(item.uploadedAt).toLocaleDateString()}</TableCell>
          <TableCell><StatusBadge status={item.statusFlag}/></TableCell></TableRow>)}</RecordsTable>
    </QueryState></>
}
