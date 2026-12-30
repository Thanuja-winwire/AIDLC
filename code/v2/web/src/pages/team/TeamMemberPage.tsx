import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { teamApi } from '../../api/endpoints';
import { LevelBadge, StatusBadge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card, PageHeader } from '../../ui/Card';
import { EmptyState, ErrorState, Loading, useLoad, useToast } from '../../ui/States';
import { ProgressOverview } from '../my/ProgressPage';
import { AssignDialog } from './AssignDialog';

export function TeamMemberPage() {
  const { id } = useParams();
  const employeeId = Number(id);
  const load = useCallback(() => teamApi.member(employeeId), [employeeId]);
  const { data, error, loading, reload } = useLoad(load);
  const toast = useToast();
  const [assigning, setAssigning] = useState(false);

  return (
    <>
      <Link to="/team" className="mb-4 inline-block text-sm font-medium text-indigo-600 hover:underline">
        ← Back to team
      </Link>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <>
          <PageHeader
            title={data.employee.full_name}
            description={`${data.employee.email} · ${data.employee.department_name ?? 'No department'}`}
            action={<Button onClick={() => setAssigning(true)}>Assign training</Button>}
          />
          <div className="space-y-6">
            <ProgressOverview summary={data.summary} />
            <Card>
              <h2 className="border-b border-slate-100 px-6 py-4 text-base font-semibold">Skills</h2>
              {data.skills.length === 0 ? (
                <EmptyState title="No skills yet" message="This person has not added any skills." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.skills.map((s) => (
                    <li key={s.skill_id} className="flex items-center justify-between px-6 py-3">
                      <span className="font-medium">{s.skill_name}</span>
                      <LevelBadge level={s.level} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <h2 className="border-b border-slate-100 px-6 py-4 text-base font-semibold">Training</h2>
              {data.assignments.length === 0 ? (
                <EmptyState title="No training assigned" message="Use “Assign training” to give this person a program." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.assignments.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-6 py-3">
                      <div>
                        <p className="font-medium">{a.program.title}</p>
                        <p className="text-xs text-slate-400">Assigned by {a.assigned_by_name}</p>
                      </div>
                      <StatusBadge status={a.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
          {assigning && (
            <AssignDialog
              employeeId={employeeId}
              employeeName={data.employee.full_name}
              onClose={() => setAssigning(false)}
              onAssigned={(title) => {
                setAssigning(false);
                toast(`${title} assigned`);
                void reload();
              }}
            />
          )}
        </>
      )}
    </>
  );
}
