import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, Clock3, Hospital as HospitalIcon, MapPin, Phone, Search } from "lucide-react"
import { useDebounce } from "@/hooks/useDebounce"
import { useCatalog, type Hospital, type Page } from "@/lib/catalog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EmptyState } from "@/components/common/CommonKit"
import { LandingFooter, LandingHelp } from "./home/LandingHelp"
import { AccountSummary } from "./home/AccountSummary"
import { CareJourney, LandingPortals } from "./home/LandingContent"
import { EditorialHero } from "./home/EditorialHero"
import { SpecialtyDirectory } from "./home/SpecialtyDirectory"
import { CareAfterVisit } from "./home/CareAfterVisit"
import "./home/landing.css"

const cities = ["", "Dhaka", "Chattogram", "Sylhet", "Rajshahi"]

function HospitalCard({ hospital }: { hospital: Hospital }) {
  const specialties = useCatalog<string[]>("hospitals/" + hospital.id + "/specializations")
  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-md border bg-card p-5 shadow-sm transition-colors hover:border-primary/45 sm:p-6">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
          <HospitalIcon className="size-5" aria-hidden="true"/>
        </span>
        {hospital.emergencyAvailable && <Badge variant="success"><Clock3 className="size-3" aria-hidden="true"/>24/7 emergency</Badge>}
      </div>
      <div className="min-w-0">
        <h3 className="break-words text-xl font-bold">{hospital.name}</h3>
        <p className="mt-2 flex min-w-0 items-start gap-1.5 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true"/>
          <span className="min-w-0 break-words">{[hospital.address, hospital.city].filter(Boolean).join(" · ")}</span>
        </p>
      </div>
      {hospital.description && <p className="break-words text-sm leading-relaxed text-muted-foreground">{hospital.description}</p>}
      {!!specialties.data?.length && <div className="flex min-w-0 flex-wrap gap-1.5">
        {specialties.data.slice(0, 4).map(name => <Badge className="max-w-full truncate" key={name} variant="secondary">{name}</Badge>)}
        {specialties.data.length > 4 && <Badge variant="outline">+{specialties.data.length - 4} more</Badge>}
      </div>}
      <div className="mt-auto flex min-w-0 flex-wrap items-center justify-between gap-3 border-t pt-3">
        <Link to={"/hospitals/" + hospital.id} className="inline-flex min-w-0 items-center gap-1.5 text-sm font-bold text-primary hover:underline">
          Doctors & schedules <ArrowUpRight className="size-4 shrink-0" aria-hidden="true"/>
        </Link>
        {hospital.phone && <a className="inline-flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
          href={"tel:" + hospital.phone} aria-label={"Call " + hospital.name + " at " + hospital.phone}>
          <Phone className="size-3.5 shrink-0" aria-hidden="true"/><span className="break-all">{hospital.phone}</span>
        </a>}
      </div>
    </article>
  )
}

function HospitalDirectory() {
  const [search, setSearch] = useState("")
  const [city, setCity] = useState("")
  const [page, setPage] = useState(0)
  const query = useDebounce(search.trim())
  const results = useCatalog<Page<Hospital>>("hospitals", { city, search: query, page, size: 9 })
  const data = results.data
  const filtering = query !== search.trim()
  function reset() {
    setSearch("")
    setCity("")
    setPage(0)
  }

  return (
    <section id="hospitals" className="min-w-0 scroll-mt-24 space-y-5" aria-labelledby="hospitals-title">
      <div className="flex min-w-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="hospitals-title" className="landing-title">Find a hospital</h2>
          <p className="mt-2 text-sm text-muted-foreground">Check specialties and doctor schedules before booking a visit.</p>
        </div>
        {data && !filtering && <output className="text-sm font-semibold text-muted-foreground">
          {data.totalElements} {data.totalElements === 1 ? "hospital" : "hospitals"} found
        </output>}
      </div>
      <div className="grid min-w-0 items-center gap-3 rounded-md border bg-card p-3 lg:grid-cols-[minmax(16rem,1fr)_auto]">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/>
          <Input aria-label="Search hospitals" type="search" className="h-10 pl-9" placeholder="Search by hospital name or address" value={search}
            onChange={event => { setSearch(event.target.value); setPage(0) }}/>
        </div>
        <div aria-label="Filter by city" role="group" className="flex min-w-0 flex-wrap gap-1">
          {cities.map(place => <Button key={place} size="sm" variant={city === place ? "secondary" : "ghost"}
            aria-pressed={city === place} onClick={() => { setCity(place); setPage(0) }}>{place || "All cities"}</Button>)}
        </div>
      </div>
      {(filtering || results.isPending) ? <p role="status" className="text-sm text-muted-foreground">Searching hospitals.</p> :
        results.isError ? <EmptyState title="Could not load hospitals" actions={<Button onClick={() => results.refetch()}>Retry</Button>}/> :
        !data?.content.length ? <EmptyState title="No matching hospitals" description="Try a different hospital name or city."
          actions={(search || city) && <Button variant="outline" onClick={reset}>Clear filters</Button>}/> :
        <>
          <div className="grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.content.map(hospital => <HospitalCard key={hospital.id} hospital={hospital}/>)}
          </div>
          {data.totalPages > 1 && <nav aria-label="Hospital pages" className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm">{page + 1} / {data.totalPages}</span>
            <Button variant="outline" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </nav>}
        </>}
    </section>
  )
}

export default function HomePage() {
  const hospitals = useCatalog<Page<Hospital>>("hospitals", { size: 50 })
  return (
    <div className="landing-page">
      <EditorialHero hospitalCount={hospitals.data?.totalElements}/>
      <div className="landing-container empty:hidden pt-6"><AccountSummary/></div>
      <div className="landing-band landing-band--paper landing-section">
        <div className="landing-container"><CareJourney/></div>
      </div>
      <CareAfterVisit/>
      <SpecialtyDirectory hospitals={hospitals.data?.content ?? []} pending={hospitals.isPending}
        failed={hospitals.isError} retry={() => hospitals.refetch()}/>
      <div className="landing-band landing-band--paper landing-section">
        <div className="landing-container"><HospitalDirectory/></div>
      </div>
      <div className="landing-band landing-band--cool">
        <div className="landing-container py-10 sm:py-14"><LandingPortals/></div>
      </div>
      <LandingHelp/>
      <LandingFooter/>
    </div>
  )
}
