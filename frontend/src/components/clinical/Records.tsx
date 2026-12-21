import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/common/CommonKit"
import { Table, TableHeader, TableHead, TableRow, TableBody } from "@/components/ui/table"

export function RecordsTable({ columns, children }: { columns: string[]; children: ReactNode }) {
  return <Table><TableHeader><TableRow>{columns.map(name => <TableHead key={name}>{name}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{children}</TableBody></Table>
}
export function QueryState({ query, empty, children }: {
  query: { isPending: boolean; isError: boolean; refetch: () => unknown }; empty?: string; children: ReactNode
}) {
  if (query.isError) return <EmptyState title="Records unavailable" actions={<Button onClick={() => query.refetch()}>Try again</Button>}/>
  if (query.isPending) return <p role="status">Loading records…</p>
  if (empty) return <EmptyState title={empty}/>
  return <>{children}</>
}
