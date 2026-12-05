import { useEffect, useRef, useState } from 'react'
import { api } from '../../api/client'
import { useResource } from '../../hooks/useResource'
import { Button, Card, EmptyState, ErrorBanner, Loading } from '../ui'

export default function MessagesTab({ contract, user }) {
  const { data, loading, error, reload } = useResource(`/api/contracts/${contract.id}/messages`)
  const [body, setBody] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)
  const canPost = user.role !== 'admin' && contract.status === 'active'

  useEffect(() => { endRef.current?.scrollIntoView?.({ behavior: 'smooth' }) }, [data])

  const send = async (e) => {
    e.preventDefault()
    if (!body.trim()) return
    setBusy(true)
    setErr('')
    try {
      await api.post(`/api/contracts/${contract.id}/messages`, { body })
      setBody('')
      reload()
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title="Messages">
      {loading && !data && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && data.length === 0 && <EmptyState icon="💬" title="No messages yet" message="Start the conversation about this contract." />}
      <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
        {data?.map((m) => {
          const mine = m.sender_id === user.id
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${mine ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-800'}`}>
                {!mine && <div className="mb-0.5 text-xs font-semibold opacity-70">{m.sender_name}</div>}
                <div className="whitespace-pre-wrap break-words">{m.body}</div>
                <div className={`mt-1 text-[11px] ${mine ? 'text-brand-100' : 'text-slate-400'}`}>{new Date(m.created_at + 'Z').toLocaleString()}</div>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>
      <ErrorBanner message={err} />
      {canPost ? (
        <form onSubmit={send} className="mt-4 flex gap-2">
          <input className="input" aria-label="Message" maxLength={2000} placeholder="Write a message…" value={body} onChange={(e) => setBody(e.target.value)} />
          <Button type="submit" loading={busy} disabled={!body.trim()}>Send</Button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-slate-500">{user.role === 'admin' ? 'Admins have read-only access to messages.' : 'This contract is closed, so no new messages can be sent.'}</p>
      )}
    </Card>
  )
}
