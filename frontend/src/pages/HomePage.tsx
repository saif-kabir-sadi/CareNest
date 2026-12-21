import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, MapPin, Phone } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useDebounce } from "@/hooks/useDebounce"
import { useCatalog, type Hospital, type Page } from "@/lib/catalog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CountUp, SpotlightCard } from "@/components/effects/ReactBitsEffects"
import { CareNestHospitalIllustration } from "@/components/brand/CareNestBrand"
import { EmptyState } from "@/components/common/CommonKit"

function HospitalCard({ hospital }: { hospital: Hospital }) {
  const specialties = useCatalog<string[]>("hospitals/" + hospital.id + "/specializations")
  const reduced = useReducedMotion()
  return <motion.article whileHover={reduced ? undefined : { y: -3 }} className="min-w-0">
    <SpotlightCard className="flex h-full min-w-0 flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><Badge variant="secondary">{hospital.city}</Badge>
        {hospital.emergencyAvailable && <Badge variant="destructive">24/7 emergency</Badge>}</div>
      <h2 className="break-words text-xl font-bold">{hospital.name}</h2>
      <p className="flex gap-2 text-sm text-muted-foreground"><MapPin size={16} className="shrink-0"/>{hospital.address}</p>
      {hospital.description && <p className="break-words text-sm">{hospital.description}</p>}
      <div className="flex flex-wrap gap-1">{specialties.data?.map(name => <Badge className="max-w-full truncate" key={name} variant="outline">{name}</Badge>)}</div>
      <a className="flex items-center gap-2 text-sm" href={"tel:" + hospital.phone}><Phone size={14}/>{hospital.phone}</a>
      <Button asChild className="mt-auto"><Link to={"/hospitals/" + hospital.id}>Doctors & schedules <ArrowRight /></Link></Button>
    </SpotlightCard>
  </motion.article>
}

export default function HomePage() {
  const [search, setSearch] = useState("")
  const [city, setCity] = useState("")
  const [page, setPage] = useState(0)
  const query = useDebounce(search.trim())
  const results = useCatalog<Page<Hospital>>("hospitals", { city, search: query, page, size: 9 })
  const data = results.data
  return <div className="space-y-7 py-6">
    <section className="grid min-w-0 items-center gap-4 overflow-hidden rounded-md bg-[#102a43] px-6 py-8 text-white md:grid-cols-[3fr_2fr] md:px-10">
      <div><h1 className="max-w-lg text-4xl font-bold tracking-tight lg:text-5xl">Find your hospital and book a visit</h1>
        <p className="mt-4 max-w-lg text-slate-200">Compare specialties, check chamber hours and reserve an appointment with your doctor.</p>
      </div><CareNestHospitalIllustration variant="dark" className="mx-auto max-w-xs md:max-w-md" />
    </section>
    <section aria-label="Hospital filters" className="grid min-w-0 gap-3 rounded-md border bg-card p-4">
      <Input aria-label="Search hospitals" type="search" placeholder="Search hospitals" value={search}
        onChange={event => { setSearch(event.target.value); setPage(0) }}/>
      <div className="flex min-w-0 flex-wrap gap-2">{["", "Dhaka", "Chattogram", "Sylhet", "Rajshahi"].map(place =>
        <Button key={place} size="sm" variant={city === place ? "default" : "outline"} aria-pressed={city === place}
          onClick={() => { setCity(place); setPage(0) }}>{place || "All cities"}</Button>)}</div>
    </section>
    {data && <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
      <h2 className="text-2xl font-bold"><CountUp value={data.totalElements}/> hospitals found</h2>
      <p className="text-sm text-muted-foreground"><CountUp value={data.content.filter(h => h.emergencyAvailable).length}/> with 24/7 emergency on this page</p>
    </div>}
    {results.isPending && <p role="status">Loading hospitals…</p>}
    {results.isError && <EmptyState title="Could not load hospitals" actions={<Button onClick={() => results.refetch()}>Retry</Button>}/>}
    {data && !data.content.length && <EmptyState title="No matching hospitals" description="Try a different name or city."/>}
    <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">{data?.content.map(hospital => <HospitalCard key={hospital.id} hospital={hospital}/>)}</div>
    {data && data.totalPages > 1 && <nav aria-label="Hospital pages" className="flex items-center justify-center gap-3">
      <Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>Previous</Button>
      {page + 1} / {data.totalPages}
      <Button variant="outline" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
    </nav>}
  </div>
}
