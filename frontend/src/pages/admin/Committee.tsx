import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import api from "@/api/client"
import { useRecords } from "@/lib/clinical"
import type { Hospital } from "@/lib/catalog"
import { PageHeader } from "@/components/common/CommonKit"
import { QueryState } from "@/components/clinical/Records"
import { StaffForm } from "@/components/operations/StaffForm"
import { NativeSelect } from "@/components/ui/input"

export default function AdminCommittee() {
  const query = useRecords<Hospital>("/public/hospitals")
  const [params] = useSearchParams()
  const [hospital, setHospital] = useState(params.get("hospital") ?? "")
  const [created, setCreated] = useState("")
  const selected = query.data?.find(item => String(item.id) === hospital)
  return <><PageHeader title="Committee accounts" description="Create a committee account for a hospital in the network."/>
    <QueryState query={query} empty={!query.data?.length ? "Register a hospital before creating an account" : undefined}>
      <section className="max-w-xl space-y-4 rounded-md border bg-card p-5">
        <label>Hospital<NativeSelect value={selected ? hospital : ""} onChange={e => { setHospital(e.target.value); setCreated("") }}>
          <option value="">Select hospital</option>{query.data?.map(item =>
            <option value={item.id} key={item.id}>{item.name} · {item.city}</option>)}</NativeSelect></label>
        {selected && <StaffForm key={selected.id} action="Create committee account" submit={async values => {
          await api.post("/admin/hospitals/" + selected.id + "/committee", values)
          setCreated(values.email + " · " + selected.name)
          toast.success("Committee account created")
        }}/>}
        {created && <p role="status" className="rounded-md bg-accent p-3 text-sm">Account created for {created}</p>}
      </section>
    </QueryState></>
}
