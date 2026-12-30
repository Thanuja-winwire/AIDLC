import { useState } from 'react';
import { errorMessage } from '../../api/client';
import { meApi } from '../../api/endpoints';
import { STATUS_LABELS, type Assignment, type Status } from '../../api/types';
import { StatusBadge } from '../../ui/Badge';
import { Card, PageHeader } from '../../ui/Card';
import { Alert, EmptyState, ErrorState, Loading, useLoad, useToast } from '../../ui/States';

const STATUSES = Object.keys(STATUS_LABELS) as Status[];

export function TrainingPage() {
  const { data, error, loading, reload } = useLoad(meApi.assignments);
  const toast = useToast();
  const [rowError, setRowError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  async function update(assignment: Assignment, status: Status) {
    setRowError(null);
    setBusyId(assignment.id);
    try {
      await meApi.updateStatus(assignment.id, status);
      toast(`${assignment.program.title}: ${STATUS_LABELS[status]}`);
      await reload();
    } catch (failure) {
      setRowError(errorMessage(failure));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title="My training" description="Programs assigned to you. Update your status as you go." />
      {rowError && (
        <div className="mb-4">
          <Alert>{rowError}</Alert>
        </div>
      )}
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.length === 0 ? (
          <Card>
            <EmptyState title="Nothing assigned" message="Training your manager assigns to you will appear here." />
          </Card>
        ) : (
          <ul className="space-y-4">
            {data.map((a) => (
              <li key={a.id}>
                <Card className="flex flex-wrap items-start justify-between gap-4 p-6">
                  <div className="min-w-0 max-w-xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-base font-semibold">{a.program.title}</h2>
                      <StatusBadge status={a.status} />
                      {!a.program.is_active && <span className="text-xs text-slate-400">Inactive program</span>}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{a.program.description}</p>
                    <p className="mt-2 text-xs text-slate-400">Assigned by {a.assigned_by_name}</p>
                  </div>
                  <select
                    aria-label={`Status for ${a.program.title}`}
                    className="input !w-auto"
                    value={a.status}
                    disabled={busyId === a.id}
                    onChange={(e) => void update(a, e.target.value as Status)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </Card>
              </li>
            ))}
          </ul>
        ))}
    </>
  );
}
