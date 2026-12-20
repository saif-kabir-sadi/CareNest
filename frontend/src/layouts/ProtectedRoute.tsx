import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import type { Role } from "@/config/navigation"

export function ProtectedRoute({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={getDashboardPathForRole(user.role)} replace />
  return children
}
