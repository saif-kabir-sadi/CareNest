import { useRecords, type Report } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { ReportTable } from "@/components/clinical/ReportTable"

export default function Reports() {
  const query = useRecords<Report>("/patient/lab-reports")
  return <><PageHeader title="Lab reports"/><QueryState query={query}><ReportTable role="patient" reports={query.data ?? []}/></QueryState></>
}
