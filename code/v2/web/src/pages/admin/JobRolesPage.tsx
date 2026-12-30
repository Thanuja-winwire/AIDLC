import { useState } from 'react';
import { errorMessage } from '../../api/client';
import { adminApi } from '../../api/endpoints';
import type { JobRole } from '../../api/types';
import { LevelBadge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card, PageHeader } from '../../ui/Card';
import { ConfirmDialog } from '../../ui/Dialog';
import { EmptyState, ErrorState, Loading, useLoad, useToast } from '../../ui/States';
import { JobRoleDialog } from './JobRoleDialog';

type Editing = { mode: 'add' } | { mode: 'edit'; jobRole: JobRole } | { mode: 'delete'; jobRole: JobRole } | null;

export function JobRolesPage() {
  const { data, error, loading, reload } = useLoad(adminApi.jobRoles);
  const toast = useToast();
  const [editing, setEditing] = useState<Editing>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function remove(jobRole: JobRole) {
    setBusy(true);
    setActionError(null);
    try {
      await adminApi.deleteJobRole(jobRole.id);
      setEditing(null);
      toast(`${jobRole.name} deleted`);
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
        title="Job roles"
        description="Set the skills and minimum levels each job role needs. A role that anyone has cannot be deleted."
        action={<Button onClick={() => setEditing({ mode: 'add' })}>Add job role</Button>}
      />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.length === 0 ? (
          <Card>
            <EmptyState title="No job roles yet" message="Add the first job role to start comparing skills." />
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">Job role</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Required skills</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((jobRole) => (
                  <tr key={jobRole.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium">{jobRole.name}</td>
                    <td className="px-6 py-4">
                      {jobRole.skills.length === 0 ? (
                        <span className="text-slate-500">No required skills</span>
                      ) : (
                        <ul className="flex flex-wrap gap-x-4 gap-y-2">
                          {jobRole.skills.map((skill) => (
                            <li key={skill.skill_id} className="flex items-center gap-1.5 text-slate-600">
                              {skill.skill_name}
                              <LevelBadge level={skill.minimum_level} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setEditing({ mode: 'edit', jobRole })}>
                          Edit<span className="sr-only"> {jobRole.name}</span>
                        </Button>
                        {!jobRole.has_users && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setActionError(null);
                              setEditing({ mode: 'delete', jobRole });
                            }}
                          >
                            Delete<span className="sr-only"> {jobRole.name}</span>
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

      {editing && editing.mode !== 'delete' && (
        <JobRoleDialog
          jobRole={editing.mode === 'edit' ? editing.jobRole : undefined}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            toast(message);
            void reload();
          }}
        />
      )}
      {editing && editing.mode === 'delete' && (
        <ConfirmDialog
          title="Delete job role"
          message={`Delete ${editing.jobRole.name}? This cannot be undone.`}
          confirmLabel="Delete"
          busy={busy}
          error={actionError}
          onClose={() => setEditing(null)}
          onConfirm={() => void remove(editing.jobRole)}
        />
      )}
    </>
  );
}
