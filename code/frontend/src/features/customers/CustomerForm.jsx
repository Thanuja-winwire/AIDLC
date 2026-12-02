import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Field } from '../../components/ui.jsx'
import { createCustomer, updateCustomer, setCustomerOwner } from './api.js'
import { listUsers } from '../users/api.js'
import { useAuth } from '../auth/AuthContext.jsx'

export default function CustomerForm({ customer, onClose }) {
  const { isAdmin } = useAuth()
  const qc = useQueryClient()
  const [f, setF] = useState({
    name: customer?.name || '', company: customer?.company || '', email: customer?.email || '',
    phone: customer?.phone || '', address: customer?.address || '', notes: customer?.notes || '',
  })
  const [ownerId, setOwnerId] = useState(customer?.owner_id || '')
  const [error, setError] = useState('')
  const users = useQuery({ queryKey: ['users', 'all'], queryFn: () => listUsers({ page_size: 100 }), enabled: isAdmin && !!customer })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const m = useMutation({
    mutationFn: async () => {
      const body = { ...f, email: f.email || null }
      const saved = customer ? await updateCustomer(customer.id, body) : await createCustomer(body)
      if (customer && isAdmin && ownerId && Number(ownerId) !== customer.owner_id) await setCustomerOwner(customer.id, Number(ownerId))
      return saved
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] })
      qc.invalidateQueries({ queryKey: ['customer'] })
      onClose()
    },
    onError: (e) => setError(e.message),
  })

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!f.name.trim()) return setError('Name is required')
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address')
    m.mutate()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Name *"><input value={f.name} onChange={set('name')} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Company"><input value={f.company} onChange={set('company')} /></Field>
        <Field label="Phone"><input value={f.phone} onChange={set('phone')} /></Field>
      </div>
      <Field label="Email"><input value={f.email} onChange={set('email')} /></Field>
      <Field label="Address"><input value={f.address} onChange={set('address')} /></Field>
      <Field label="Notes"><textarea rows={3} value={f.notes} onChange={set('notes')} /></Field>
      {isAdmin && customer && (
        <Field label="Owner">
          <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
            {(users.data?.items || []).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      )}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={m.isPending}>{m.isPending ? 'Saving…' : 'Save customer'}</Button>
      </div>
    </form>
  )
}
