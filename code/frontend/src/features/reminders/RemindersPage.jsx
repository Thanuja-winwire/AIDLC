import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { PageHeader, Spinner, ErrorState, EmptyState, Pager } from '../../components/ui.jsx'
import { listReminders } from './api.js'
import { ReminderItem } from './ReminderList.jsx'
import ReminderForm from './ReminderForm.jsx'
import { Modal } from '../../components/ui.jsx'

const tabs = [['', 'All'], ['today', 'Today'], ['overdue', 'Overdue'], ['upcoming', 'Upcoming']]

export default function RemindersPage() {
  const [due, setDue] = useState('')
  const [page, setPage] = useState(1)
  const [edit, setEdit] = useState(null)
  const params = { due, page, page_size: 20, status: 'pending' }
  const { data, isLoading, error } = useQuery({ queryKey: ['reminders', params], queryFn: () => listReminders(params) })

  return (
    <div>
      <PageHeader title="Reminders" subtitle="Follow-ups you need to act on" />
      <div className="mb-4 flex gap-1 border-b border-slate-200">
        {tabs.map(([k, label]) => (
          <button key={k} onClick={() => { setDue(k); setPage(1) }}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${due === k ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            {label}
          </button>
        ))}
      </div>
      {isLoading && <Spinner />}
      {error && <ErrorState error={error} />}
      {data && data.items.length === 0 && <EmptyState title="Nothing due" message="You're all caught up. Add reminders from a lead or customer." />}
      {data && data.items.length > 0 && (
        <>
          <ul className="space-y-2">{data.items.map((r) => <ReminderItem key={r.id} r={r} onEdit={setEdit} />)}</ul>
          <Pager page={data.page} pageSize={data.page_size} total={data.total} onChange={setPage} />
        </>
      )}
      {edit && <Modal title="Edit reminder" onClose={() => setEdit(null)}><ReminderForm reminder={edit} onClose={() => setEdit(null)} /></Modal>}
    </div>
  )
}
