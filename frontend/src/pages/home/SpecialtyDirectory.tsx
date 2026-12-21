import { useState } from "react"
import { Activity, ArrowUpRight, Baby, Brain, HeartPulse, Stethoscope } from "lucide-react"
import { Link } from "react-router-dom"
import { useCatalog, type Hospital } from "@/lib/catalog"
import { NativeSelect } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const iconStyles = [
  "bg-[#e2f2e7] text-[#126045] dark:bg-[#21453b] dark:text-emerald-100",
  "bg-[#fdebdc] text-[#914526] dark:bg-[#472b25] dark:text-orange-100",
  "bg-[#e7eef9] text-[#315487] dark:bg-[#253a59] dark:text-blue-100",
  "bg-[#f1eafa] text-[#684084] dark:bg-[#382b4c] dark:text-violet-100",
]

function specialtyIcon(name: string) {
  const specialty = name.toLowerCase()
  if (specialty.includes("cardio")) return HeartPulse
  if (/p(ae|e)diatr/.test(specialty)) return Baby
  if (specialty.includes("neuro")) return Brain
  if (specialty.includes("medicine")) return Stethoscope
  return Activity
}

export function SpecialtyDirectory({ hospitals, pending, failed, retry }: {
  hospitals: Hospital[]; pending: boolean; failed: boolean; retry: () => void
}) {
  const [hospitalId, setHospitalId] = useState<number>()
  const selected = hospitals.find(hospital => hospital.id === hospitalId) ?? hospitals[0]
  const specialties = useCatalog<string[]>(`hospitals/${selected?.id}/specializations`, {}, !!selected)
  return (
    <section id="specialties" className="landing-band landing-band--warm landing-section" aria-labelledby="specialty-title">
      <div className="landing-container">
        <header className="mx-auto max-w-2xl text-center">
          <h2 id="specialty-title" className="landing-title">Explore medical specialties</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">Choose a hospital to see the specialties in its doctor directory.</p>
        </header>
        <div className="mx-auto mt-7 max-w-lg">
          <label htmlFor="specialty-hospital" className="mb-2 block text-sm font-semibold">Hospital</label>
          <NativeSelect id="specialty-hospital" className="h-11 bg-card" value={selected?.id ?? ""} disabled={!selected}
            onChange={event => setHospitalId(Number(event.target.value))}>
            {!selected && <option value="">{pending ? "Loading hospitals…" : "No hospital selected"}</option>}
            {hospitals.map(hospital => <option key={hospital.id} value={hospital.id}>{hospital.name} · {hospital.city}</option>)}
          </NativeSelect>
        </div>
        {failed && <div className="mt-5 text-center"><Button variant="outline" onClick={retry}>Retry hospital list</Button></div>}
        {selected && specialties.isPending && <p className="mt-5 text-center text-sm text-muted-foreground" role="status">Loading specialties…</p>}
        {selected && specialties.isError && <div className="mt-5 text-center"><Button variant="outline" onClick={() => specialties.refetch()}>Retry specialties</Button></div>}
        {selected && specialties.data?.length === 0 && <p className="mt-5 text-center text-sm text-muted-foreground">No specialties listed for this hospital.</p>}
        {selected && !!specialties.data?.length && (
          <ul className="mt-7 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(13.5rem,1fr))]">
            {specialties.data.map((name, index) => {
              const Icon = specialtyIcon(name)
              return (
                <li key={name} className="min-w-0">
                  <Link to={`/hospitals/${selected.id}?specialty=${encodeURIComponent(name)}`}
                    className="group flex h-full min-w-0 items-center gap-3 rounded-md border bg-card p-4 font-bold hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring">
                    <span className={`grid size-11 shrink-0 place-items-center rounded-full ${iconStyles[index % iconStyles.length]}`}><Icon className="size-5" aria-hidden="true"/></span>
                    <span className="min-w-0 flex-1 break-words">{name}</span>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true"/>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        <p className="mt-6 text-center"><a href="#hospitals" className="text-sm font-bold text-primary hover:underline">Browse all hospitals</a></p>
      </div>
    </section>
  )
}
