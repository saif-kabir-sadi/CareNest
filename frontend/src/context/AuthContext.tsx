import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import axios from "axios"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import api from "@/api/client"
import { navigation, type Role } from "@/config/navigation"

type User = { id: number; fullName: string; role: Role; email: string; hospitalName?: string }
function useSession() {
  const [user, setUser] = useState<User>()
  const [loading, setLoading] = useState(true)
  const client = useQueryClient()
  const pending = useRef<AbortController | null>(null)

  useEffect(() => {
    const abort = new AbortController()
    pending.current = abort
    try {
      localStorage.removeItem("carenest_token")
      localStorage.removeItem("carenest_user")
    } catch { /* Storage can be unavailable in private browser contexts. */ }

    function clear() {
      pending.current?.abort()
      client.clear()
      setUser(undefined)
      setLoading(false)
    }

    window.addEventListener("carenest:expired", clear)
    api.get<User>("/auth/me", { signal: abort.signal })
      .then(({ data }) => { if (!abort.signal.aborted) setUser(data) })
      .catch(() => { if (!abort.signal.aborted) setUser(undefined) })
      .finally(() => { if (!abort.signal.aborted) setLoading(false) })

    return () => {
      abort.abort()
      window.removeEventListener("carenest:expired", clear)
    }
  }, [client])

  async function authenticate(path: string, payload: object) {
    const { data } = await api.post<{ user: User }>(path, payload)
    pending.current?.abort()
    client.clear()
    setUser(data.user)
    setLoading(false)
    return data.user
  }

  async function logout() {
    try {
      await api.post("/auth/logout")
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error
    }
    pending.current?.abort()
    client.clear()
    setUser(undefined)
    setLoading(false)
  }

  return {
    user, loading,
    isAuthenticated: !!user,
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

export const googleSignInPath = "/api/oauth2/authorization/google"

export function useAuthOptions() {
  return useQuery({
    queryKey: ["auth", "options"],
    queryFn: async ({ signal }) =>
      (await api.get<{ googleEnabled: boolean; demoEnabled: boolean; passwordRecoveryEnabled: boolean; minimumPasswordLength: number }>("/auth/options", { signal })).data,
    staleTime: 5 * 60 * 1000,
  })
}
