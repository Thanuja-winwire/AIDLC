import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, CalendarClock, Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, Modal, Spinner, fmtDateTime } from '../../components/ui.jsx'
import { completeReminder, deleteReminder, listReminders } from './api.js'
import ReminderForm from './ReminderForm.jsx'

export function ReminderItem({ r, onEdit }) {
  const qc = useQueryClient()
  const refresh = () => ['reminders', 'notifications', 'dashboard'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
  const done = useMutation({ mutationFn: () => completeReminder(r.id), onSuccess: refresh })
  const del = useMutation({ mutationFn: () => deleteReminder(r.id), onSuccess: refresh })
  return (
    <li className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card">
      <div className={`rounded-full p-2 ${r.is_overdue ? 'bg-red-50 text-red-600' : 'bg-brand-50 text-brand-600'}`}><CalendarClock className="h-4 w-4" /></div>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${r.status === 'completed' ? 'text-slate-400 line-through' : ''}`}>{r.title}</p>
        <p className="text-xs text-slate-500">{fmtDateTime(r.due_at)}</p>
        {r.note && <p className="mt-1 text-sm text-slate-600">{r.note}</p>}
        <div className="mt-1 flex gap-2">
          {r.is_overdue && <Badge color="red">Overdue</Badge>}
          {r.status === 'completed' && <Badge color="green">Completed</Badge>}
        </div>
      </div>
      <div className="flex gap-1">
        {r.status === 'pending' && (
          <button aria-label="Complete reminder" onClick={() => done.mutate()} className="rounded-md p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"><Check className="h-4 w-4" /></button>
        )}
        <button aria-label="Reschedule reminder" onClick={() => onEdit(r)} className="rounded-md p-1 text-slate-400 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
        <button aria-label="Delete reminder" onClick={() => del.mutate()} className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
      </div>
    </li>
  )
}

export default function ReminderList({ target }) {
  const [modal, setModal] = useState(null)
  const { data, isLoading, error } = useQuery({ queryKey: ['reminders', target], queryFn: () => listReminders({ ...target, page_size: 100 }) })
  return (
    <div className="space-y-3">
      <Button onClick={() => setModal({})}><Plus className="h-4 w-4" />Add reminder</Button>
      {isLoading && <Spinner />}
      {error && <ErrorState error={error} />}
      {data && data.items.length === 0 && <EmptyState title="No reminders" message="Schedule a follow-up so nothing slips." />}
      {data && data.items.length > 0 && (
        <ul className="space-y-2">{data.items.map((r) => <ReminderItem key={r.id} r={r} onEdit={(x) => setModal(x)} />)}</ul>
      )}
      {modal && (
        <Modal title={modal.id ? 'Edit reminder' : 'New reminder'} onClose={() => setModal(null)}>
          <ReminderForm reminder={modal.id ? modal : undefined} target={target} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  )
}
