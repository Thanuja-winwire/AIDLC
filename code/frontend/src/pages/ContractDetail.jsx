import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, money } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useResource } from '../hooks/useResource'
import { Button, ErrorBanner, Loading, Modal, PageHeader, StatusBadge } from '../components/ui'
import DeliverablesTab from '../components/contract/DeliverablesTab'
import MessagesTab from '../components/contract/MessagesTab'
import MilestonesTab from '../components/contract/MilestonesTab'
import PaymentsTab from '../components/contract/PaymentsTab'

const TABS = [['milestones', 'Milestones'], ['deliverables', 'Deliverables'], ['messages', 'Messages'], ['payments', 'Payments']]

export default function ContractDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: c, loading, error, reload } = useResource(`/api/contracts/${id}`)
  const milestones = useResource(`/api/contracts/${id}/milestones`)
  const [tab, setTab] = useState('milestones')
  const [err, setErr] = useState('')
  const [confirm, setConfirm] = useState(null)

  const refresh = () => { reload(); milestones.reload() }
  const run = async (action) => {
    setErr('')
    setConfirm(null)
    try { await api.post(`/api/contracts/${id}/${action}`); refresh() } catch (e) { setErr(e.message) }
  }

  if (loading) return <Loading />
  if (error) return <ErrorBanner message={error} onRetry={reload} />
  if (!c) return null
  const isClient = user.role === 'client' && c.client_id === user.id
  const active = c.status === 'active'

  return (
    <>
      <PageHeader
        title={c.project_title}
        subtitle={`${c.client_name} ↔ ${c.freelancer_name} · ${money(c.amount)}`}
        action={
          <div className="flex items-center gap-2">
            <StatusBadge status={c.status} />
            {isClient && active && (
              <>
                <Button onClick={() => setConfirm('complete')}>Complete</Button>
                <Button variant="danger" onClick={() => setConfirm('cancel')}>Cancel</Button>
              </>
            )}
          </div>
        }
      />
      <ErrorBanner message={err} />
      <div className="mt-4 flex gap-1 border-b border-slate-200" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition ${tab === key ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tab === 'milestones' && <MilestonesTab contract={c} milestones={milestones} isClient={isClient} />}
        {tab === 'deliverables' && <DeliverablesTab contract={c} milestones={milestones} user={user} onChange={refresh} />}
        {tab === 'messages' && <MessagesTab contract={c} user={user} />}
        {tab === 'payments' && <PaymentsTab contract={c} milestones={milestones} user={user} onChange={milestones.reload} />}
      </div>
      <Modal open={Boolean(confirm)} title={confirm === 'complete' ? 'Complete this contract?' : 'Cancel this contract?'} onClose={() => setConfirm(null)}>
        <p className="mb-5 text-sm text-slate-600">
          {confirm === 'complete' ? 'All milestones must be completed. The project will be marked completed.' : 'The project will return to published so other proposals can be accepted.'}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirm(null)}>Keep as is</Button>
          <Button variant={confirm === 'cancel' ? 'danger' : 'primary'} onClick={() => run(confirm)}>Confirm</Button>
        </div>
      </Modal>
    </>
  )
}
