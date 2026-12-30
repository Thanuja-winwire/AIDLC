import { useState } from 'react';
import { errorMessage } from '../../api/client';
import { adminApi } from '../../api/endpoints';
import { ROLE_LABELS, type User } from '../../api/types';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card, PageHeader } from '../../ui/Card';
import { ConfirmDialog } from '../../ui/Dialog';
import { EmptyState, ErrorState, Loading, useLoad, useToast } from '../../ui/States';
import { EmployeeDialog } from './EmployeeDialog';

type Editing = { mode: 'add' } | { mode: 'edit'; user: User } | { mode: 'deactivate'; user: User } | null;

export function EmployeesPage() {
  const { data, error, loading, reload } = useLoad(adminApi.employees);
  const toast = useToast();
  const [editing, setEditing] = useState<Editing>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function setActive(user: User, active: boolean) {
    setBusy(true);
    setActionError(null);
    try {
      await adminApi.updateEmployee(user.id, { is_active: active });
      setEditing(null);
      toast(`${user.full_name} ${active ? 'reactivated' : 'deactivated'}`);
      await reload();
    } catch (failure) {
      setActionError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Employees"
        description="Add people, change roles, job roles, departments and managers, and deactivate accounts."
        action={<Button onClick={() => setEditing({ mode: 'add' })}>Add employee</Button>}
      />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.length === 0 ? (
          <Card>
            <EmptyState title="No employees yet" message="Add the first employee to get started." />
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Role</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Job role</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Department</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Manager</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-medium">{user.full_name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{ROLE_LABELS[user.role]}</td>
                    <td className="px-6 py-4 text-slate-600">{user.job_role_name ?? '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{user.department_name ?? '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{user.manager_name ?? '—'}</td>
                    <td className="px-6 py-4">
                      <Badge tone={user.is_active ? 'success' : 'neutral'}>{user.is_active ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setEditing({ mode: 'edit', user })}>
                          Edit<span className="sr-only"> {user.full_name}</span>
                        </Button>
                        {user.is_active ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setActionError(null);
                              setEditing({ mode: 'deactivate', user });
                            }}
                          >
                            Deactivate<span className="sr-only"> {user.full_name}</span>
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" onClick={() => void setActive(user, true)}>
                            Reactivate<span className="sr-only"> {user.full_name}</span>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}

      {editing && editing.mode !== 'deactivate' && (
        <EmployeeDialog
          employee={editing.mode === 'edit' ? editing.user : undefined}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            toast(message);
            void reload();
          }}
        />
      )}
      {editing && editing.mode === 'deactivate' && (
        <ConfirmDialog
          title="Deactivate employee"
          message={`Deactivate ${editing.user.full_name}? They will no longer be able to sign in.`}
          confirmLabel="Deactivate"
          busy={busy}
          error={actionError}
          onClose={() => setEditing(null)}
          onConfirm={() => void setActive(editing.user, false)}
        />
      )}
    </>
  );
}
