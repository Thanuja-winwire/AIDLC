import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, useAsync } from '../components/ui'
import { formatDateTime, titleCase } from '../lib/format'
import type { Role, User } from '../types'

const ROLES: Role[] = ['admin', 'attendant', 'customer']

export default function Users() {
  const { user: me } = useAuth()
  const { data, loading, error, reload } = useAsync(() => api.listUsers(), [])
  const [creating, setCreating] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function update(u: User, patch: { role?: Role; is_active?: boolean }) {
    setActionError(null)
    try {
      await api.updateUser(u.id, patch)
      void reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Create staff accounts, change roles and deactivate users."
        actions={
          <Button onClick={() => setCreating(true)} data-testid="new-user">
            <Plus className="h-4 w-4" /> New user
          </Button>
        }
      />
      {actionError && <div className="mb-4"><ErrorBanner message={actionError} /></div>}
      <Card>
        {loading && !data ? (
          <Spinner />
        ) : error ? (
          <div className="p-4"><ErrorBanner message={error} onRetry={reload} /></div>
        ) : !data || data.length === 0 ? (
          <EmptyState title="No users yet" />
        ) : (
          <Table headers={['Name', 'Username', 'Role', 'Status', 'Created', '']}>
            {data.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{u.full_name}</Td>
                <Td>{u.username}</Td>
                <Td>
                  <Select
                    value={u.role}
                    disabled={u.id === me?.id}
                    onChange={(e) => update(u, { role: e.target.value as Role })}
                    aria-label={`Role for ${u.username}`}
                    className="!w-auto !py-1"
                  >
                    {ROLES.map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}
                  </Select>
                </Td>
                <Td>{u.is_active ? <Badge tone="green">Active</Badge> : <Badge tone="slate">Inactive</Badge>}</Td>
                <Td>{formatDateTime(u.created_at)}</Td>
                <Td>
                  {u.id !== me?.id && (
                    <Button size="sm" variant="secondary" onClick={() => update(u, { is_active: !u.is_active })}>
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {creating && <CreateUser onClose={() => setCreating(false)} onDone={() => { setCreating(false); void reload() }} />}
    </div>
  )
}

function CreateUser({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ full_name: '', username: '', password: '', role: 'attendant' as Role })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.createUser(form)
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="New user" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <Field label="Full name"><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></Field>
        <Field label="Username"><Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required minLength={3} /></Field>
        <Field label="Password" hint="At least 8 characters"><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} /></Field>
        <Field label="Role">
          <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
            {ROLES.map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}
          </Select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>Create user</Button>
        </div>
      </form>
    </Modal>
  )
}
