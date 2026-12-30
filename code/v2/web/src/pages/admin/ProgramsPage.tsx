import { useState } from 'react';
import { errorMessage } from '../../api/client';
import { adminApi } from '../../api/endpoints';
import type { Program } from '../../api/types';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card, PageHeader } from '../../ui/Card';
import { ConfirmDialog } from '../../ui/Dialog';
import { EmptyState, ErrorState, Loading, useLoad, useToast } from '../../ui/States';
import { ProgramDialog } from './ProgramDialog';

type Editing = { mode: 'add' } | { mode: 'edit'; program: Program } | { mode: 'delete'; program: Program } | null;

export function ProgramsPage() {
  const { data, error, loading, reload } = useLoad(adminApi.programs);
  const toast = useToast();
  const [editing, setEditing] = useState<Editing>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function remove(program: Program) {
    setBusy(true);
    setActionError(null);
    try {
      await adminApi.deleteProgram(program.id);
      setEditing(null);
      toast(`${program.title} deleted`);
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
        title="Training programs"
        description="Manage the training catalog. A program that has been assigned can only be made inactive."
        action={<Button onClick={() => setEditing({ mode: 'add' })}>Add program</Button>}
      />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.length === 0 ? (
          <Card>
            <EmptyState title="No programs yet" message="Add the first training program to get started." />
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">Program</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Skills</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((program) => (
                  <tr key={program.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-medium">{program.title}</p>
                      {program.description && <p className="line-clamp-2 text-xs text-slate-500">{program.description}</p>}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {program.skills.length > 0 ? program.skills.map((s) => s.name).join(', ') : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge tone={program.is_active ? 'success' : 'neutral'}>{program.is_active ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setEditing({ mode: 'edit', program })}>
                          Edit<span className="sr-only"> {program.title}</span>
                        </Button>
                        {!program.has_assignments && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setActionError(null);
                              setEditing({ mode: 'delete', program });
                            }}
                          >
                            Delete<span className="sr-only"> {program.title}</span>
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
        <ProgramDialog
          program={editing.mode === 'edit' ? editing.program : undefined}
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
          title="Delete program"
          message={`Delete ${editing.program.title}? This cannot be undone.`}
          confirmLabel="Delete"
          busy={busy}
          error={actionError}
          onClose={() => setEditing(null)}
          onConfirm={() => void remove(editing.program)}
        />
      )}
    </>
  );
}
