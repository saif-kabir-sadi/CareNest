import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Bell, Check, LogOut, Moon, Sun } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import api from "@/api/client"
import { getDashboardPathForRole, useAuth } from "@/context/AuthContext"
import { useTheme } from "@/context/ThemeContext"
import { CommandPalette } from "@/components/common/CommandPalette"
import { Button } from "@/components/ui/button"
import {
  Avatar, AvatarFallback, DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/primitives"

type Notice = { id: number; title: string; message: string; read: boolean }

export function useUnread() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["notifications", user?.id, "count"],
    enabled: !!user,
    queryFn: async () => (await api.get<{ unreadCount: number }>("/notifications/unread-count")).data.unreadCount,
    refetchInterval: 15000,
  }).data ?? 0
}

function Notifications({ id }: { id: number }) {
  const [open, setOpen] = useState(false)
  const count = useUnread()
  const client = useQueryClient()
  const { data, isPending, isError } = useQuery({
    queryKey: ["notifications", id, "recent"],
    enabled: open,
    staleTime: 0,
    refetchInterval: open ? 15000 : false,
    queryFn: async () => (await api.get<{ content: Notice[] }>("/notifications", { params: { size: 5 } })).data.content,
  })
  const read = useMutation({
    mutationFn: (noticeId: number) => api.patch("/notifications/" + noticeId + "/read"),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["notifications", id] })
      void client.invalidateQueries({ queryKey: ["clinical", id, "/notifications"] })
      void client.invalidateQueries({ queryKey: ["clinical", id, "/notifications/unread-count"] })
    },
    onError: () => toast.error("Unable to mark the notification as read."),
  })
  return <DropdownMenu open={open} onOpenChange={setOpen}>
    <DropdownMenuTrigger asChild>
      <Button size="icon" variant="ghost" className="relative" aria-label={`Notifications, ${count} unread`}>
        <Bell />
        {count > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-primary px-1 text-xs text-primary-foreground">{count > 99 ? "99+" : count}</span>}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-80 p-3 text-sm">
      <DropdownMenuLabel>Notifications</DropdownMenuLabel>
      {isPending ? "Loading." : isError ? "Notifications unavailable" : !data.length ? "No notifications yet." :
        data.map(item => <div key={item.id} className="min-w-0 border-t py-3">
          <p className={item.read ? "break-words" : "break-words font-bold text-primary"}>{item.title}</p>
          <p className="whitespace-pre-wrap break-words text-xs text-muted-foreground">{item.message}</p>
          {!item.read && <DropdownMenuItem className="mt-1" disabled={read.isPending} onSelect={event => {
            event.preventDefault()
            read.mutate(item.id)
          }}><Check className="size-4" aria-hidden="true"/> Mark read</DropdownMenuItem>}
        </div>)}
      <DropdownMenuItem>Close</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
}

export function HeaderActions({ publicPage = false }: { publicPage?: boolean }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  return <div className="ml-auto flex min-w-0 items-center gap-0.5 sm:gap-2">
    <CommandPalette role={user?.role} />
    <Button size="icon" variant="ghost" onClick={toggleTheme} aria-label="Toggle theme">
      {theme === "light" ? <Moon /> : <Sun />}
    </Button>
    {user ? <>
      {publicPage && <Button asChild size="sm" className="hidden sm:inline-flex"><Link to={getDashboardPathForRole(user.role)}>Dashboard</Link></Button>}
      <Notifications id={user.id} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" aria-label="Account menu">
            <Avatar><AvatarFallback>{user.fullName.split(/\s+/).slice(0, 2).map(part => part[0]).join("")}</AvatarFallback></Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{user.fullName}</DropdownMenuLabel>
          <DropdownMenuItem asChild><Link to={getDashboardPathForRole(user.role)}>Dashboard</Link></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => {
            void logout().then(() => navigate("/login", { replace: true }))
              .catch(() => toast.error("Unable to sign out. Try again."))
          }}><LogOut size={16} />Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </> : <>
      <Button asChild size="sm" variant="ghost"><Link to="/login">Sign in</Link></Button>
      <Button asChild size="sm"><Link to="/register">Register</Link></Button>
    </>}
  </div>
}
