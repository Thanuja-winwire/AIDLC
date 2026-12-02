import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, EmptyState, ErrorState, PageHeader, Spinner, fmtDateTime, fmtMoney } from '../../components/ui.jsx'
import { getDashboard } from '../reports/api.js'

function Metric({ label, value }) {
  return (
    <Card>
      <h3>{label}</h3>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </Card>
  )
}

function RemList({ title, items, tone }) {
  return (
    <Card>
      <h3 className="mb-3">{title}</h3>
      {items.length === 0 ? <p className="text-sm text-slate-500">Nothing here.</p> : (
        <ul className="space-y-2 text-sm">
          {items.map((r) => (
            <li key={r.id} className="flex justify-between gap-2">
              <span className="font-medium">{r.title}</span>
              <span className={tone}>{fmtDateTime(r.due_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
  if (isLoading) return <Spinner />
  if (error) return <ErrorState error={error} />
  const m = data.metrics
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Your sales at a glance" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Pipeline value" value={fmtMoney(m.pipeline_value)} />
        <Metric label="Won revenue" value={fmtMoney(m.won_revenue)} />
        <Metric label="Conversion rate" value={`${(m.conversion_rate * 100).toFixed(0)}%`} />
        <Metric label="Overdue reminders" value={m.overdue_reminders} />
      </div>
      <Card>
        <h3 className="mb-4">Leads by stage</h3>
        {data.pipeline.length === 0 ? <EmptyState title="No pipeline data" /> : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.pipeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="stage_name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <RemList title="Due today" items={data.reminders.due_today} tone="text-slate-500" />
        <RemList title="Overdue" items={data.reminders.overdue} tone="text-red-600" />
      </div>
      <Card>
        <h3 className="mb-3">Recent interactions</h3>
        {data.recent_interactions.length === 0 ? <p className="text-sm text-slate-500">No interactions logged yet.</p> : (
          <ul className="divide-y divide-slate-100 text-sm">
            {data.recent_interactions.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2">
                <span><span className="font-medium capitalize">{i.type}</span> · {i.summary}</span>
                <span className="shrink-0 text-xs text-slate-500">{fmtDateTime(i.occurred_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
