import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download } from 'lucide-react'
import { Button, Card, ErrorState, PageHeader, Spinner, Table, fmtMoney } from '../../components/ui.jsx'
import { downloadCsv, getBreakdown, getSummary } from './api.js'
import { listUsers } from '../users/api.js'
import { useAuth } from '../auth/AuthContext.jsx'

const iso = (d) => d.toISOString().slice(0, 10)
const today = new Date()
const monthAgo = new Date(Date.now() - 30 * 86400000)

export default function ReportsPage() {
  const { isAdmin } = useAuth()
  const [from, setFrom] = useState(iso(monthAgo))
  const [to, setTo] = useState(iso(today))
  const [exec, setExec] = useState('')
  const [err, setErr] = useState('')
  const invalid = from > to
  const params = { date_from: from, date_to: to, executive_id: isAdmin ? exec : undefined }

  const summary = useQuery({ queryKey: ['report-summary', params], queryFn: () => getSummary(params), enabled: !invalid })
  const breakdown = useQuery({ queryKey: ['report-breakdown', from, to], queryFn: () => getBreakdown({ date_from: from, date_to: to }), enabled: isAdmin && !invalid })
  const users = useQuery({ queryKey: ['users', 'all'], queryFn: () => listUsers({ page_size: 100 }), enabled: isAdmin })

  const s = summary.data
  const chart = s ? [
    { name: 'Created', value: s.leads_created }, { name: 'Won', value: s.leads_won },
    { name: 'Lost', value: s.leads_lost }, { name: 'Interactions', value: s.interactions_logged },
  ] : []

  const exportCsv = async () => {
    setErr('')
    try { await downloadCsv({ date_from: from, date_to: to }) } catch (e) { setErr(e.message) }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Sales performance for a date range"
        actions={<Button variant="secondary" disabled={invalid} onClick={exportCsv}><Download className="h-4 w-4" />Export CSV</Button>} />
      <Card className="grid gap-3 sm:grid-cols-3">
        <div><label htmlFor="from">From</label><input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label htmlFor="to">To</label><input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        {isAdmin && (
          <div>
            <label htmlFor="exec">Executive</label>
            <select id="exec" value={exec} onChange={(e) => setExec(e.target.value)}>
              <option value="">All executives</option>
              {(users.data?.items || []).filter((u) => u.role === 'sales_executive').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        )}
      </Card>
      {invalid && <ErrorState error={{ message: 'The start date must not be after the end date.' }} />}
      {err && <ErrorState error={{ message: err }} />}
      {summary.isLoading && <Spinner />}
      {summary.error && <ErrorState error={summary.error} />}
      {s && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Leads created', s.leads_created], ['Won', s.leads_won], ['Lost', s.leads_lost],
              ['Conversion rate', `${(s.conversion_rate * 100).toFixed(0)}%`], ['Pipeline value', fmtMoney(s.pipeline_value)],
              ['Won revenue', fmtMoney(s.won_revenue)], ['Interactions', s.interactions_logged], ['Overdue reminders', s.overdue_reminders],
            ].map(([l, v]) => <Card key={l}><h3>{l}</h3><p className="mt-2 text-2xl font-semibold">{v}</p></Card>)}
          </div>
          <Card>
            <h3 className="mb-4">Activity</h3>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}
      {isAdmin && breakdown.data && (
        <section>
          <h2 className="mb-3">By executive</h2>
          <Table
            rows={breakdown.data}
            rowKey={(r) => r.executive_id}
            columns={[
              { key: 'executive_name', header: 'Executive' },
              { key: 'leads_created', header: 'Created' },
              { key: 'leads_won', header: 'Won' },
              { key: 'leads_lost', header: 'Lost' },
              { key: 'conversion_rate', header: 'Conversion', render: (r) => `${(r.conversion_rate * 100).toFixed(0)}%` },
              { key: 'won_revenue', header: 'Won revenue', render: (r) => fmtMoney(r.won_revenue) },
            ]}
          />
        </section>
      )}
    </div>
  )
}
