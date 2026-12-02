import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Field, fromLocalInput, toLocalInput } from '../../components/ui.jsx'
import { createReminder, updateReminder } from './api.js'

export default function ReminderForm({ reminder, target = {}, onClose }) {
  const qc = useQueryClient()
  const [title, setTitle] = useState(reminder?.title || '')
  const [note, setNote] = useState(reminder?.note || '')
  const [due, setDue] = useState(toLocalInput(reminder?.due_at))
  const [error, setError] = useState('')

  const m = useMutation({
    mutationFn: () => {
      const body = { title: title.trim(), note, due_at: fromLocalInput(due) }
      return reminder ? updateReminder(reminder.id, body) : createReminder({ ...body, ...target })
    },
    onSuccess: () => {
      ;['reminders', 'notifications', 'dashboard'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      onClose()
    },
    onError: (e) => setError(e.message),
  })

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!title.trim()) return setError('Title is required')
    if (!due) return setError('Due date is required')
    m.mutate()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Title *"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Due *"><input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
      <Field label="Note"><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={m.isPending}>{m.isPending ? 'Saving…' : 'Save reminder'}</Button>
      </div>
    </form>
  )
}
