import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Target } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, Modal, PageHeader, Pager, Spinner, Table, fmtMoney, statusColor } from '../../components/ui.jsx'
import { listLeads } from './api.js'
import { listStages } from '../pipeline/api.js'
import LeadForm from './LeadForm.jsx'

export default function LeadsPage() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ q: '', status: '', stage_id: '', source: '' })
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const params = { ...filters, page, page_size: 20 }
  const { data, isLoading, error } = useQuery({ queryKey: ['leads', params], queryFn: () => listLeads(params) })
  const stages = useQuery({ queryKey: ['stages'], queryFn: listStages })
  const set = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1) }
  const newBtn = <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />New lead</Button>

  return (
    <div>
      <PageHeader title="Leads" subtitle="Prospects moving through your pipeline" actions={newBtn} />
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="pl-9" placeholder="Search leads" value={filters.q} onChange={set('q')} />
        </div>
        <select value={filters.status} onChange={set('status')} aria-label="Status">
          <option value="">All statuses</option>
          {['open', 'won', 'lost', 'converted'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filters.stage_id} onChange={set('stage_id')} aria-label="Stage">
          <option value="">All stages</option>
          {(stages.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input placeholder="Source" value={filters.source} onChange={set('source')} />
      </div>
      {isLoading && <Spinner />}
      {error && <ErrorState error={error} />}
      {data && data.items.length === 0 && (
        <EmptyState title="No leads found" message="Create a lead or adjust your filters." action={newBtn} />
      )}
      {data && data.items.length > 0 && (
        <>
          <Table
            rows={data.items}
            onRowClick={(r) => navigate(`/leads/${r.id}`)}
            columns={[
              { key: 'name', header: 'Lead', render: (r) => <span className="inline-flex items-center gap-2 font-medium text-slate-900"><Target className="h-4 w-4 text-brand-500" />{r.name}</span> },
              { key: 'company', header: 'Company' },
              { key: 'stage_name', header: 'Stage' },
              { key: 'estimated_value', header: 'Value', render: (r) => fmtMoney(r.estimated_value) },
              { key: 'status', header: 'Status', render: (r) => <Badge color={statusColor[r.status]}>{r.status}</Badge> },
              { key: 'owner_name', header: 'Owner' },
            ]}
          />
          <Pager page={data.page} pageSize={data.page_size} total={data.total} onChange={setPage} />
        </>
      )}
      {open && <Modal title="New lead" onClose={() => setOpen(false)}><LeadForm onClose={() => setOpen(false)} /></Modal>}
    </div>
  )
}
