import { useId } from "react"
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { QueryState } from "@/components/clinical/Records"
import { useRecord } from "@/lib/clinical"

interface Day { date: string; appointments: number; reports: number }

export function ActivityChart({ scope }: { scope: "committee" | "admin" }) {
  const query = useRecord<Day[]>("/" + scope + "/activity")
  const fill = useId()
  return <section className="min-w-0 rounded-md border bg-card p-4 sm:p-6">
    <h2 className="text-xl font-bold">Activity over the last 7 days</h2>
    <p className="mb-4 text-sm text-muted-foreground">Scheduled visits excluding cancellations, and lab reports by upload date.</p>
    <QueryState query={query}>
      <div className="h-64 min-w-0" role="img" aria-label="Daily appointments and lab reports over the last seven days">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={query.data} margin={{ left: -22, right: 10, top: 8 }}>
            <defs><linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35}/>
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02}/>
            </linearGradient></defs>
            <CartesianGrid stroke="var(--border)" vertical={false}/>
            <XAxis dataKey="date" tickFormatter={date => date.slice(5)} stroke="var(--muted-foreground)" fontSize={11} tickMargin={7}/>
            <YAxis allowDecimals={false} stroke="var(--muted-foreground)" fontSize={11}/>
            <Tooltip contentStyle={{ background: "var(--popover)", color: "var(--foreground)", borderColor: "var(--border)" }}/>
            <Legend/>
            <Area name="Appointments" dataKey="appointments" type="monotone" stroke="var(--primary)" strokeWidth={2} fill={`url(#${fill})`} isAnimationActive={false}/>
            <Area name="Lab reports" dataKey="reports" type="monotone" stroke="#a855f7" strokeWidth={2} fill="transparent" isAnimationActive={false}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm"><summary className="cursor-pointer text-primary">View daily counts</summary>
        <ul className="mt-2 grid gap-1">{query.data?.map(row => <li key={row.date}>{row.date} · {row.appointments} visits · {row.reports} reports</li>)}</ul>
      </details>
    </QueryState>
  </section>
}
