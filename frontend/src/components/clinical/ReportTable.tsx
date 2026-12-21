import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { StatusBadge } from "@/components/common/StatusBadge"
import { ImagePreviewModal } from "@/components/common/CommonKit"
import { RecordsTable, QueryState } from "./Records"
import { download, type Report } from "@/lib/clinical"
import { useAuth } from "@/context/AuthContext"
import api from "@/api/client"

function Scan({ report, path, close }: { report: Report; path: string; close: () => void }) {
  const { user } = useAuth()
  const query = useQuery({ queryKey: ["scan", user?.id, path], gcTime: 0, queryFn: async ({ signal }) =>
    (await api.get<Blob>(path, { responseType: "blob", signal })).data })
  const [src, setSrc] = useState("")
  useEffect(() => {
    if (!query.data) return
    const url = URL.createObjectURL(query.data)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [query.data])
  return <QueryState query={query}><ImagePreviewModal src={src} title={report.testName} onClose={close}/></QueryState>
}

export function ReportTable({ reports, role }: { reports: Report[]; role: "patient" | "doctor" | "lab" }) {
  const [scan, setScan] = useState<Report | null>(null)
  const path = (id: number) => (role === "lab" ? "/lab/reports/" : "/" + role + "/lab-reports/") + id + "/download"
  if (!reports.length) return <p className="text-sm text-muted-foreground">No lab reports on file.</p>
  return <>
    <RecordsTable columns={["Test", role === "lab" ? "Patient" : "Hospital", "Findings", "Status", "File"]}>{reports.map(report =>
      <TableRow key={report.id}><TableCell><strong>{report.testName}</strong><p>{report.testCategory}</p></TableCell>
        <TableCell>{role === "lab" ? report.patientName : report.hospitalName}</TableCell><TableCell>{report.resultSummary || "-"}
          {report.referenceRange && <p>Reference range � {report.referenceRange}</p>}</TableCell>
        <TableCell><StatusBadge status={report.statusFlag}/></TableCell>
        <TableCell><div className="flex flex-wrap gap-2">
          {(/image\/(png|jpeg)/i.test(report.contentType) || /\.(png|jpe?g)$/i.test(report.fileName)) &&
            <Button size="sm" variant="outline" onClick={() => setScan(report)}>Preview</Button>}
          <Button size="sm" onClick={() => download(path(report.id), report.fileName)}>Download</Button>
        </div></TableCell></TableRow>)}</RecordsTable>
    {scan && <Scan key={scan.id} report={scan} path={path(scan.id)} close={() => setScan(null)}/>}
  </>
}
