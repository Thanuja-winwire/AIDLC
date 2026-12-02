import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { Badge, Button, ErrorState, Field, Modal, PageHeader, Pager, Spinner, Table } from '../../components/ui.jsx'
import { createUser, listUsers, updateUser } from './api.js'
import { useAuth } from '../auth/AuthContext.jsx'

function UserForm({ u, onClose }) {
  const qc = useQueryClient()
  const [f, setF] = useState({ name: u?.name || '', email: u?.email || '', password: '', role: u?.role || 'sales_executive' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const m = useMutation({
    mutationFn: () => {
      if (u) {
        const body = { name: f.name, email: f.email, role: f.role }
        if (f.password) body.password = f.password
        return updateUser(u.id, body)
      }
      return createUser(f)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); onClose() },
    onError: (e) => setError(e.message),
  })
  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!f.name.trim()) return setError('Name is required')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address')
    if ((!u || f.password) && f.password.length < 8) return setError('Password must be at least 8 characters')
    m.mutate()
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Name *"><input value={f.name} onChange={set('name')} /></Field>
      <Field label="Email *"><input value={f.email} onChange={set('email')} /></Field>
      <Field label={u ? 'New password (optional)' : 'Password *'}><input type="password" value={f.password} onChange={set('password')} /></Field>
      <Field label="Role">
        <select value={f.role} onChange={set('role')}>
          <option value="sales_executive">Sales Executive</option>
          <option value="admin">Admin</option>
        </select>
      </Field>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={m.isPending}>{m.isPending ? 'Saving…' : 'Save user'}</Button>
      </div>
    </form>
  )
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [err, setErr] = useState('')
  const { data, isLoading, error } = useQuery({ queryKey: ['users', page], queryFn: () => listUsers({ page, page_size: 20 }) })
  const toggle = useMutation({
    mutationFn: (u) => updateUser(u.id, { is_active: !u.is_active }),
    onSuccess: () => { setErr(''); qc.invalidateQueries({ queryKey: ['users'] }) },
    onError: (e) => setErr(e.message),
  })

  return (
    <div>
      <PageHeader title="Users" subtitle="Manage team access"
        actions={<Button onClick={() => setModal({})}><Plus className="h-4 w-4" />New user</Button>} />
      {err && <div className="mb-4"><ErrorState error={{ message: err }} /></div>}
      {isLoading && <Spinner />}
      {error && <ErrorState error={error} />}
      {data && (
        <>
          <Table
            rows={data.items}
            columns={[
              { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
              { key: 'email', header: 'Email' },
              { key: 'role', header: 'Role', render: (r) => <Badge color={r.role === 'admin' ? 'indigo' : 'slate'}>{r.role === 'admin' ? 'Admin' : 'Sales Executive'}</Badge> },
              { key: 'is_active', header: 'Status', render: (r) => <Badge color={r.is_active ? 'green' : 'red'}>{r.is_active ? 'Active' : 'Inactive'}</Badge> },
              {
                key: 'actions', header: '', render: (r) => (
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => setModal(r)}>Edit</Button>
                    <Button variant="ghost" disabled={r.id === me?.id} onClick={() => toggle.mutate(r)}>{r.is_active ? 'Deactivate' : 'Activate'}</Button>
                  </div>
                ),
              },
            ]}
          />
          <Pager page={data.page} pageSize={data.page_size} total={data.total} onChange={setPage} />
        </>
      )}
      {modal && <Modal title={modal.id ? 'Edit user' : 'New user'} onClose={() => setModal(null)}><UserForm u={modal.id ? modal : undefined} onClose={() => setModal(null)} /></Modal>}
    </div>
  )
}
