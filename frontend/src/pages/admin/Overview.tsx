import { Link } from "react-router-dom"
import { Building2, MapPin, Siren } from "lucide-react"
import { useRecords } from "@/lib/clinical"
import type { Hospital } from "@/lib/catalog"
import { PageHeader, MetricStatCard } from "@/components/common/CommonKit"
import { ActivityChart } from "@/components/operations/ActivityChart"
import { QueryState } from "@/components/clinical/Records"
import { Button } from "@/components/ui/button"

export default function AdminOverview() {
  const query = useRecords<Hospital>("/public/hospitals")
  const hospitals = query.data ?? []
  return <><PageHeader title="Network overview" actions={<Button asChild><Link to="/admin/hospitals">Manage hospitals</Link></Button>}/>
    <QueryState query={query}><div className="grid min-w-0 gap-3 md:grid-cols-3">
      <MetricStatCard label="Active hospitals" value={hospitals.length} icon={Building2}/>
      <MetricStatCard label="Cities served" value={new Set(hospitals.map(h => h.city.trim().toLowerCase())).size} icon={MapPin}/>
      <MetricStatCard label="24/7 emergency hospitals" value={hospitals.filter(h => h.emergencyAvailable).length} icon={Siren}/>
    </div></QueryState>
    <ActivityChart scope="admin"/>
  </>
}
