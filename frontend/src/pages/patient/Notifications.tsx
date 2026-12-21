import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import api from "@/api/client"
import { useRecords } from "@/lib/clinical"
import { PageHeader } from "@/components/common/CommonKit"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { QueryState } from "@/components/clinical/Records"

interface Notice { id: number; title: string; message: string; read: boolean; type: string }
export default function Notifications() {
  const query = useRecords<Notice>("/notifications")
  const client = useQueryClient()
  const read = useMutation({ mutationFn: (id?: number) => api.patch(id ? "/notifications/" + id + "/read" : "/notifications/read-all"),
    onSuccess: async () => {
      await Promise.all(["clinical", "notifications"].map(key => client.invalidateQueries({ queryKey: [key] })))
    }, onError: () => toast.error("Could not mark notifications as read.") })
  return <><PageHeader title="Notifications" actions={<Button disabled={read.isPending || !query.data?.some(n => !n.read)} onClick={() => read.mutate(undefined)}>Mark all read</Button>}/>
    <QueryState query={query} empty={!query.data?.length ? "No notifications yet" : undefined}>{query.data?.map(n =>
      <article key={n.id} className="space-y-2 rounded-md border bg-card p-4"><Badge variant="secondary">{n.type}</Badge>
        <h2 className="font-bold">{n.title}</h2><p>{n.message}</p>{n.read ? <small>Read</small> :
          <Button variant="outline" size="sm" disabled={read.isPending} onClick={() => read.mutate(n.id)}>Mark read</Button>}</article>)}</QueryState></>
}
