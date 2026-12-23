import { useState } from "react"
import { Search } from "lucide-react"
import { Link } from "react-router-dom"
import { statuses, useRecords, useRecord, type Visit } from "@/lib/clinical"
import type { Doctor } from "@/lib/catalog"
import { PageHeader } from "@/components/common/CommonKit"
import { StatusBadge } from "@/components/common/StatusBadge"
import { RecordsTable, QueryState } from "@/components/clinical/Records"
import { Input, Label, NativeSelect } from "@/components/ui/input"
import { TableCell, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"

export default function Queue() {
  const [date, setDate] = useState("")
  const [status, setStatus] = useState("")
  const [search, setSearch] = useState("")
  const params: Record<string, string> = {}
  if (date) params.date = date
  if (status) params.status = status
  const profile = useRecord<Doctor>("/doctor/profile")
  const visits = useRecords<Visit>("/doctor/appointments", params)
  const query = search.trim().toLowerCase().replace(/\s+/g, " ")
  const token = query.match(/^#?\s*(\d+)$/)?.[1]
  const matches = visits.data?.filter(visit => !query ||
    visit.patientName?.toLowerCase().replace(/\s+/g, " ").includes(query) ||
    visit.patientEmail?.toLowerCase().includes(query) ||
    (token !== undefined && visit.tokenNumber === Number(token))
  )

  function clearFilters() {
    setSearch("")
    setDate("")
    setStatus("")
  }

  return <>
    <PageHeader title="Patient queue" description={profile.data && [
      profile.data.fullName, profile.data.specialization, profile.data.qualification, profile.data.chamberRoom,
    ].filter(Boolean).join(" · ")}/>
    <div className="flex min-w-0 flex-wrap items-end gap-3 rounded-md border bg-card p-4">
      <div className="grid min-w-0 flex-[1_1_15rem] gap-1.5">
        <Label htmlFor="queue-search">Search patients</Label>
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/>
          <Input id="queue-search" type="search" className="pl-9" placeholder="Name, email or token" autoComplete="off"
            value={search} onChange={event => setSearch(event.target.value)}/>
        </div>
      </div>
      <div className="grid min-w-0 flex-[1_1_9rem] gap-1.5 sm:flex-none">
        <Label htmlFor="queue-date">Visit date</Label>
        <Input id="queue-date" type="date" value={date} onChange={event => setDate(event.target.value)}/>
      </div>
      <div className="grid min-w-0 flex-[1_1_9rem] gap-1.5 sm:flex-none">
        <Label htmlFor="queue-status">Visit status</Label>
        <NativeSelect id="queue-status" value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">All statuses</option>{statuses.map(value => <option key={value}>{value}</option>)}
        </NativeSelect>
      </div>
      <Button variant="outline" disabled={!search && !date && !status} onClick={clearFilters}>Clear filters</Button>
    </div>
    {visits.isSuccess && <p role="status" className="text-sm text-muted-foreground">
      {matches?.length ?? 0} {(matches?.length ?? 0) === 1 ? "visit" : "visits"} found
    </p>}
    <QueryState query={visits} empty={!matches?.length ? (query ? "No patients match this search" : "No matching visits") : undefined}>
      <RecordsTable columns={["Token", "Patient", "Visit", "Symptoms", "Status", "Consultation"]}>
        {matches?.map(visit => (
          <TableRow key={visit.id}>
            <TableCell>#{visit.tokenNumber}</TableCell>
            <TableCell><strong>{visit.patientName}</strong><p>{visit.patientEmail}</p></TableCell>
            <TableCell>{visit.appointmentDate}<p>{visit.startTime.slice(0, 5)}–{visit.endTime.slice(0, 5)}</p></TableCell>
            <TableCell>{visit.symptoms || "—"}</TableCell>
            <TableCell><StatusBadge status={visit.status}/></TableCell>
            <TableCell><Button asChild size="sm"><Link to={"/doctor/consult/" + visit.id}>
              {visit.hasPrescription || visit.status === "CANCELLED" ? "View summary" : "Consult & prescribe"}
            </Link></Button></TableCell>
          </TableRow>
        ))}
      </RecordsTable>
    </QueryState>
  </>
}
