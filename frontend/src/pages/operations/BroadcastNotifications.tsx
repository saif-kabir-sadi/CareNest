import { useState, type FormEvent } from "react"
import { Bell, CheckCircle2, Send, UsersRound } from "lucide-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import api, { extractErrorMessage } from "@/api/client"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { PageHeader } from "@/components/common/CommonKit"

const committeeAudiences = [
  { value: "DOCTORS", label: "Doctors at this hospital" },
  { value: "LAB_ASSISTANTS", label: "Lab assistants at this hospital" },
  { value: "PATIENTS", label: "Patients with a visit at this hospital" },
] as const

const adminAudiences = [
  { value: "PATIENTS", label: "All patients" },
  { value: "COMMITTEES", label: "All hospital committees" },
] as const

type Audience = (typeof committeeAudiences | typeof adminAudiences)[number]["value"]
type Draft = { audience: Audience; label: string; title: string; message: string; expectedCount: number }
const endpoint = "/notifications/broadcast"
const recipientLabel = (count: number) => count === 1 ? "1 account" : `${count.toLocaleString()} accounts`

export default function BroadcastNotifications() {
  const { user } = useAuth()
  const client = useQueryClient()
  const admin = user?.role === "PLATFORM_ADMIN"
  const audiences = admin ? adminAudiences : committeeAudiences
  const [selected, setSelected] = useState<Audience | "">("")
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [draft, setDraft] = useState<Draft>()
  const [result, setResult] = useState<{ count: number; label: string }>()
  const audience = audiences.find(item => item.value === selected)
  const countQuery = useQuery({
    queryKey: ["broadcast-recipients", user?.id, selected],
    enabled: !!audience,
    staleTime: 0,
    queryFn: async ({ signal }) => (await api.get<{ count: number }>(endpoint + "/recipients", {
      params: { audience: selected }, signal,
    })).data.count,
  })

  const send = useMutation({
    mutationFn: async (entry: Draft) => (await api.post<{ count: number }>(endpoint, {
      audience: entry.audience, title: entry.title, message: entry.message, expectedCount: entry.expectedCount,
    })).data.count,
    onSuccess: (count, entry) => {
      setResult({ count, label: entry.label })
      setDraft(undefined)
      setTitle("")
      setMessage("")
      void client.invalidateQueries({ queryKey: ["notifications"] })
      void client.invalidateQueries({ queryKey: ["broadcast-recipients"] })
    },
    onError: () => { void countQuery.refetch() },
  })

  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!audience || !title.trim() || !message.trim()) return
    send.reset()
    setResult(undefined)
    const latest = await countQuery.refetch()
    if (latest.isError || !latest.data) return
    setDraft({ audience: audience.value, label: audience.label, title: title.trim(), message: message.trim(), expectedCount: latest.data })
  }

  return (
    <>
      <PageHeader title="Send notification" description="Send an announcement to the CareNest bell for the audience you choose."/>
      {result && <p role="status" className="flex min-w-0 items-start gap-2 rounded-md border border-primary/25 bg-accent p-4 text-sm text-accent-foreground">
        <CheckCircle2 className="size-5 shrink-0" aria-hidden="true"/>
        <span>Notification sent to <strong>{recipientLabel(result.count)}</strong> · {result.label}</span>
      </p>}
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <form onSubmit={review} className="min-w-0 rounded-md border bg-card p-4 sm:p-6">
          <fieldset disabled={countQuery.isFetching} className="grid min-w-0 gap-4">
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="broadcast-audience">Audience</Label>
              <NativeSelect id="broadcast-audience" required value={selected} onChange={event => {
                setSelected(event.target.value as Audience | "")
                setResult(undefined)
              }}>
                <option value="">Choose recipient group</option>
                {audiences.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </NativeSelect>
              {audience && <p role={countQuery.isError ? "alert" : "status"} className="text-sm text-muted-foreground">
                {countQuery.isFetching ? "Checking recipients…" : countQuery.isError ? "Could not check recipients." :
                  countQuery.data ? recipientLabel(countQuery.data) + " will receive this notification." : "This group has no recipients."}
              </p>}
              {countQuery.isError && <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => countQuery.refetch()}>Retry recipient count</Button>}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="broadcast-title">Title</Label>
              <Input id="broadcast-title" required value={title} maxLength={150} onChange={event => setTitle(event.target.value)}/>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="broadcast-message">Message</Label>
              <Textarea id="broadcast-message" required rows={6} value={message} maxLength={2000}
                aria-describedby="broadcast-message-count" onChange={event => setMessage(event.target.value)}/>
              <p id="broadcast-message-count" className="text-right text-xs text-muted-foreground">{message.length}/2000</p>
            </div>
            <Button className="w-fit max-w-full" disabled={!title.trim() || !message.trim() || countQuery.isError || !countQuery.data}>
              <Send aria-hidden="true"/> Review notification
            </Button>
          </fieldset>
        </form>
        <aside className="min-w-0 rounded-md border bg-secondary/45 p-5">
          <UsersRound className="mb-3 size-6 text-primary" aria-hidden="true"/>
          <h2 className="font-bold">Who receives it</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {admin ? "Choose active patient accounts or active hospital committee accounts across the network." :
              `Only staff assigned to ${user?.hospitalName || "your hospital"} or patients with a non-cancelled appointment there. Each account receives one copy.`}
          </p>
          <div className="mt-4 flex items-start gap-2 border-t pt-4 text-sm">
            <Bell className="size-4 shrink-0 text-primary" aria-hidden="true"/>
            <p>Announcements appear in the notification bell after the recipient signs in.</p>
          </div>
        </aside>
      </div>
      {draft && <Dialog open onOpenChange={open => { if (!open && !send.isPending) setDraft(undefined) }}>
        <DialogContent>
          <DialogTitle>Send this notification?</DialogTitle>
          <DialogDescription>{draft.label} · {recipientLabel(draft.expectedCount)}</DialogDescription>
          <div className="min-w-0 space-y-2 rounded-md border bg-muted p-3">
            <p className="font-bold break-words">{draft.title}</p>
            <p className="max-h-48 overflow-auto text-sm whitespace-pre-wrap break-words">{draft.message}</p>
          </div>
          {send.isError && <p role="alert" className="text-sm text-destructive">{extractErrorMessage(send.error, "Unable to send. Review the notification and try again.")}</p>}
          <DialogFooter>
            <Button variant="outline" disabled={send.isPending} onClick={() => setDraft(undefined)}>Go back</Button>
            <Button disabled={send.isPending || send.isError} onClick={() => send.mutate(draft)}>
              {send.isPending ? "Sending…" : "Send notification"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>}
    </>
  )
}
