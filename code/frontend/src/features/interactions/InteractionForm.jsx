import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Field, fromLocalInput, toLocalInput } from '../../components/ui.jsx'
import { createInteraction } from './api.js'

export default function InteractionForm({ target, onDone }) {
  const qc = useQueryClient()
  const [type, setType] = useState('call')
  const [summary, setSummary] = useState('')
  const [when, setWhen] = useState(toLocalInput())
  const [error, setError] = useState('')

  const m = useMutation({
    mutationFn: () => createInteraction({ type, summary: summary.trim(), occurred_at: fromLocalInput(when), ...target }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['interactions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      onDone()
    },
    onError: (e) => setError(e.message),
  })

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!summary.trim()) return setError('Summary is required')
    m.mutate()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {['call', 'email', 'meeting', 'note'].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="When"><input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></Field>
      </div>
      <Field label="Summary *"><textarea rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} /></Field>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit" disabled={m.isPending}>{m.isPending ? 'Saving…' : 'Log interaction'}</Button>
      </div>
    </form>
  )
}
