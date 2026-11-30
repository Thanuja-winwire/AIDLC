import { useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useApiMutation, useUsers } from '../hooks/useApi.js';
import { formatDate } from '../lib/format.js';
import { Button, EmptyState, ErrorBanner, Field, Modal, PageHeader, TableSkeleton, useToast } from '../components/ui.jsx';

function CreateTechnicianModal({ onClose }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const toast = useToast();
  const m = useApiMutation((b) => api.post('/users', b), ['users', 'technicians']);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const fe = m.error?.fieldErrors || {};
  return (
    <Modal
      title="Create technician"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={m.isPending} onClick={() => m.mutate(form, { onSuccess: () => { toast('Technician created'); onClose(); } })}>Create</Button>
        </>
      }
    >
      <ErrorBanner error={Object.keys(fe).length ? null : m.error} />
      <Field label="Name" error={fe.name}><input className="input" value={form.name} onChange={set('name')} /></Field>
      <Field label="Email" error={fe.email}><input type="email" className="input" value={form.email} onChange={set('email')} /></Field>
      <Field label="Temporary password" error={fe.password} hint="At least 8 characters"><input type="password" className="input" value={form.password} onChange={set('password')} /></Field>
    </Modal>
  );
}

export default function UserManagementPage() {
  const { user: me } = useAuth();
  const { data, isLoading, error, refetch } = useUsers();
  const [creating, setCreating] = useState(false);
  const toast = useToast();
  const role = useApiMutation(({ id, role: r }) => api.put(`/users/${id}/role`, { role: r }), ['users', 'technicians']);

  const change = (u, r) =>
    role.mutate({ id: u.id, role: r }, { onSuccess: () => toast(`${u.name} is now ${r.toLowerCase()}`), onError: (e) => toast(e.message, 'error') });

  return (
    <>
      <PageHeader title="Users" subtitle="Manage accounts and roles" actions={<Button onClick={() => setCreating(true)}><UserPlus size={16} /> Create technician</Button>} />
      <ErrorBanner error={error} onRetry={refetch} />
      {isLoading ? <TableSkeleton /> : data?.length === 0 ? (
        <EmptyState icon={Users} title="No users">Users will be listed here.</EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Joined</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-slate-400">(you)</span>}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <select className="input w-40 py-1" value={u.role} onChange={(e) => change(u, e.target.value)} aria-label={`Role for ${u.name}`}>
                      <option value="CUSTOMER">Customer</option>
                      <option value="TECHNICIAN">Technician</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {creating && <CreateTechnicianModal onClose={() => setCreating(false)} />}
    </>
  );
}
