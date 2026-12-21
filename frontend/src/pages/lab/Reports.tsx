import { Link } from "react-router-dom"
import { useRecords, type Report } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { ReportTable } from "@/components/clinical/ReportTable"
import { Button } from "@/components/ui/button"

export default function LabReports() {
  const query = useRecords<Report>("/lab/reports")
  return <><PageHeader title="Hospital reports" actions={<Button asChild><Link to="/lab">Upload report</Link></Button>}/>
    <QueryState query={query}><ReportTable reports={query.data ?? []} role="lab"/></QueryState></>
}
