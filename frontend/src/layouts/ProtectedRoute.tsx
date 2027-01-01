import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import type { Role } from "@/config/navigation"

export function ProtectedRoute({ role, children }: { role: Role; children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-4 text-sm text-muted-foreground" role="status">Checking session.</p>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={getDashboardPathForRole(user.role)} replace />
  return children
}
