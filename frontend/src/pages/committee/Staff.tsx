import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import api from "@/api/client"
import { useRecords } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { StatusBadge } from "@/components/common/StatusBadge"
import { QueryState, RecordsTable } from "@/components/clinical/Records"
import { StaffForm, type StaffRecord } from "@/components/operations/StaffForm"
import { TableCell, TableRow } from "@/components/ui/table"

export default function LabStaff() {
  const path = "/committee/lab-assistants"
  const staff = useRecords<StaffRecord>(path)
  const client = useQueryClient()
  return <><PageHeader title="Lab assistants"/>
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[2fr_3fr]">
      <section className="min-w-0 space-y-4 rounded-md border bg-card p-5"><h2 className="font-bold">Add lab assistant</h2>
        <StaffForm action="Create lab account" submit={async values => {
          await api.post(path, values)
          void client.invalidateQueries({ queryKey: ["clinical"] })
          toast.success("Lab account created")
        }}/></section>
      <QueryState query={staff} empty={!staff.data?.length ? "No lab assistants" : undefined}>
        <RecordsTable columns={["Name","Email","Phone","Status"]}>{staff.data?.map(item =>
          <TableRow key={item.id}><TableCell>{item.fullName}</TableCell><TableCell>{item.email}</TableCell>
            <TableCell>{item.phone || "—"}</TableCell><TableCell><StatusBadge status={item.active ? "ACTIVE" : "INACTIVE"}/></TableCell></TableRow>)}
        </RecordsTable>
      </QueryState>
    </div></>
}
