import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useQueryClient } from "@tanstack/react-query"
import api from "@/api/client"
import { navigation, type Role } from "@/config/navigation"

type User = { id: number; fullName: string; role: Role; email: string; hospitalName?: string }
type Session = { token: string; user: User }

function restore() {
  try {
    const token = localStorage.getItem("carenest_token")
    const user: User = JSON.parse(localStorage.getItem("carenest_user") ?? "null")
    if (token && user?.id && Object.hasOwn(navigation, user.role)) return { token, user }
  } catch { /* Ignore invalid saved sessions. */ }
  return null
}

function useSession() {
  const [session, setSession] = useState(restore)
  const client = useQueryClient()
  useEffect(() => {
    function sync() {
      client.clear()
      setSession(restore())
    }
    function storage(event: StorageEvent) {
      if (!event.key || ["carenest_token", "carenest_user"].includes(event.key)) sync()
    }
    window.addEventListener("storage", storage)
    window.addEventListener("carenest:expired", sync)
    return () => {
      window.removeEventListener("storage", storage)
      window.removeEventListener("carenest:expired", sync)
    }
  }, [client])

  async function authenticate(path: string, payload: object) {
    const { data } = await api.post<Session>(path, payload)
    localStorage.setItem("carenest_token", data.token)
    localStorage.setItem("carenest_user", JSON.stringify(data.user))
    client.clear()
    setSession(data)
    return data.user
  }

  function logout() {
    localStorage.removeItem("carenest_token")
    localStorage.removeItem("carenest_user")
    client.clear()
    setSession(null)
  }

  return {
    user: session?.user,
    token: session?.token,
    isAuthenticated: !!session,
    login: (email: string, password: string) => authenticate("/auth/login", { email, password }),
    registerPatient: (payload: object) => authenticate("/auth/register", payload),
    logout,
  }
}

const AuthContext = createContext<ReturnType<typeof useSession> | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const value = useSession()
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth requires AuthProvider")
  return value
}

export function getDashboardPathForRole(role: Role) {
  return navigation[role]?.[0]?.to ?? "/"
}
