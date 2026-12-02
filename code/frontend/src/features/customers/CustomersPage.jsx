import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Users } from 'lucide-react'
import { Button, EmptyState, ErrorState, Modal, PageHeader, Pager, Spinner, Table } from '../../components/ui.jsx'
import { listCustomers } from './api.js'
import CustomerForm from './CustomerForm.jsx'

export default function CustomersPage() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const params = { q, page, page_size: 20 }
  const { data, isLoading, error } = useQuery({ queryKey: ['customers', params], queryFn: () => listCustomers(params) })

  const newBtn = <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />New customer</Button>

  return (
    <div>
      <PageHeader title="Customers" subtitle="People and companies you do business with" actions={newBtn} />
      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input className="pl-9" placeholder="Search customers" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
      </div>
      {isLoading && <Spinner />}
      {error && <ErrorState error={error} />}
      {data && data.items.length === 0 && (
        <EmptyState title="No customers yet" message="Add your first customer or convert a lead to get started." action={newBtn} />
      )}
      {data && data.items.length > 0 && (
        <>
          <Table
            rows={data.items}
            onRowClick={(r) => navigate(`/customers/${r.id}`)}
            columns={[
              { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
              { key: 'company', header: 'Company' },
              { key: 'email', header: 'Email' },
              { key: 'phone', header: 'Phone' },
              { key: 'owner_name', header: 'Owner', render: (r) => <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5 text-slate-400" />{r.owner_name}</span> },
            ]}
          />
          <Pager page={data.page} pageSize={data.page_size} total={data.total} onChange={setPage} />
        </>
      )}
      {open && <Modal title="New customer" onClose={() => setOpen(false)}><CustomerForm onClose={() => setOpen(false)} /></Modal>}
    </div>
  )
}
