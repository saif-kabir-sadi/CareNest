import { useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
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
  const [params, setParams] = useSearchParams()
  const creating = params.get("create") === "1"
  function setCreating(open: boolean) {
    const next = new URLSearchParams(params)
    if (open) next.set("create", "1")
    else next.delete("create")
    setParams(next, { replace: true })
  }
  return <><PageHeader title="Lab assistants" actions={<Dialog open={creating} onOpenChange={setCreating}>
    <DialogTrigger asChild><Button>Create lab assistant account</Button></DialogTrigger>
    <DialogContent><DialogTitle>Create lab assistant account</DialogTitle>
      <DialogDescription>Give a lab assistant access to reports for your hospital.</DialogDescription>
      <StaffForm columns action="Create lab assistant account" submit={async values => {
        await api.post(path, values)
        void client.invalidateQueries({ queryKey: ["clinical"] })
        setCreating(false)
        toast.success("Lab account created")
      }}/>
    </DialogContent>
  </Dialog>}/>
      <QueryState query={staff} empty={!staff.data?.length ? "No lab assistants" : undefined}>
        <RecordsTable columns={["Name","Email","Phone","Status"]}>{staff.data?.map(item =>
          <TableRow key={item.id}><TableCell>{item.fullName}</TableCell><TableCell>{item.email}</TableCell>
            <TableCell>{item.phone || "-"}</TableCell><TableCell><StatusBadge status={item.active ? "ACTIVE" : "INACTIVE"}/></TableCell></TableRow>)}
        </RecordsTable>
      </QueryState>
  </>
}
