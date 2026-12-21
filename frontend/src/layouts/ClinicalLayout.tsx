import { Navigate, Outlet, useLocation } from "react-router-dom"
import { navigation, type Role } from "@/config/navigation"

export function ClinicalLayout({ role }: { role: Role }) {
  const { search, hash } = useLocation()
  const tab = new URLSearchParams(search).get("tab") ?? (role === "LAB_ASSISTANT" || role === "PLATFORM_ADMIN" ? hash.slice(1) : "")
  if (tab) {
    const items = navigation[role]
    const target = items.find(item => item.to.endsWith("/" + tab))
    return <Navigate replace to={target?.to ?? items[0].to}/>
  }
  return <section className="min-w-0 space-y-5 break-words py-6"><Outlet/></section>
}
