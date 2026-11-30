import { useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useChangeRole, useCreateTechnician, useUsers } from '../hooks/useApi';
import { Button, Card, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Select, SkeletonRows, useToast } from '../components/ui';
import { ROLE_LABELS, formatDate } from '../lib/format';

function CreateTechnicianModal({ open, onClose }) {
  const create = useCreateTechnician();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const close = () => {
    setForm({ name: '', email: '', password: '' });
    setErrors({});
    onClose();
  };

  const submit = () => {
    const local = {};
    if (!form.name.trim()) local.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) local.email = 'Enter a valid email address';
    if (form.password.length < 8) local.password = 'Password must be at least 8 characters';
    setErrors(local);
    if (Object.keys(local).length) return;
    create.mutate(
      { name: form.name.trim(), email: form.email.trim(), password: form.password },
      {
        onSuccess: () => {
          toast.success('Technician created');
          close();
        },
        onError: (err) => setErrors(err.fieldErrors && Object.keys(err.fieldErrors).length ? err.fieldErrors : { form: err.message }),
      },
    );
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Create technician"
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button loading={create.isPending} onClick={submit}>
            Create
          </Button>
        </>
      }
    >
      <ErrorBanner error={errors.form} />
      <Field label="Full name" htmlFor="techName" error={errors.name}>
        <Input id="techName" value={form.name} invalid={!!errors.name} onChange={set('name')} />
      </Field>
      <Field label="Email" htmlFor="techEmail" error={errors.email}>
        <Input id="techEmail" type="email" value={form.email} invalid={!!errors.email} onChange={set('email')} />
      </Field>
      <Field label="Temporary password" htmlFor="techPassword" error={errors.password} hint="At least 8 characters">
        <Input id="techPassword" type="password" value={form.password} invalid={!!errors.password} onChange={set('password')} />
      </Field>
    </Modal>
  );
}

export default function UserManagementPage() {
  const { user: me } = useAuth();
  const { data, isLoading, error, refetch } = useUsers();
  const changeRole = useChangeRole();
  const toast = useToast();
  const [createOpen, setCreateOpen] = useState(false);

  const onRole = (u, role) => {
    if (role === u.role) return;
    changeRole.mutate(
      { id: u.id, role },
      { onSuccess: () => toast.success(`${u.name} is now ${ROLE_LABELS[role]}`), onError: (e) => toast.error(e.message) },
    );
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage accounts and roles"
        actions={
          <Button icon={UserPlus} onClick={() => setCreateOpen(true)}>
            Create technician
          </Button>
        }
      />
      <Card className="overflow-hidden">
        {error ? (
          <div className="p-4">
            <ErrorBanner error={error} onRetry={refetch} />
          </div>
        ) : isLoading ? (
          <SkeletonRows rows={4} />
        ) : data.length === 0 ? (
          <EmptyState icon={Users} title="No users" />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-3 py-3 font-medium">Email</th>
                  <th className="px-3 py-3 font-medium">Joined</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {u.name}
                      {u.id === me.id && <span className="ml-2 text-xs text-slate-400">(you)</span>}
                    </td>
                    <td className="px-3 py-3 text-slate-600">{u.email}</td>
                    <td className="px-3 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-3 py-3">
                      <Select
                        aria-label={`Role for ${u.name}`}
                        className="!w-40"
                        value={u.role}
                        disabled={changeRole.isPending}
                        onChange={(e) => onRole(u, e.target.value)}
                      >
                        {Object.entries(ROLE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <CreateTechnicianModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
}
