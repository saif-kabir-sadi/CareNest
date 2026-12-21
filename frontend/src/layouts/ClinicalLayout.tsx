import { Navigate, Outlet, useLocation } from "react-router-dom"
import { navigation } from "@/config/navigation"

export function ClinicalLayout({ role }: { role: "PATIENT" | "DOCTOR" | "HOSPITAL_COMMITTEE" }) {
  const { search } = useLocation()
  const tab = new URLSearchParams(search).get("tab")
  if (tab) {
    const items = navigation[role]
    const target = items.find(item => item.to.endsWith("/" + tab))
    return <Navigate replace to={target?.to ?? items[0].to}/>
  }
  return <section className="min-w-0 space-y-5 break-words py-6"><Outlet/></section>
}
