import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gapsApi, teamApi } from '../../api/endpoints';
import { ErrorState, Loading, useLoad, useToast } from '../../ui/States';
import { GapReportView } from './GapReportView';

export function TeamMemberGapsPage() {
  const { id } = useParams();
  const employeeId = Number(id);
  const load = useCallback(() => gapsApi.teamMember(employeeId), [employeeId]);
  const { data, error, loading, reload } = useLoad(load);
  const toast = useToast();

  async function assign(programId: number) {
    await teamApi.assign(employeeId, programId);
    toast('Program assigned');
    await reload();
  }

  return (
    <>
      <Link to="/gaps/team" className="mb-4 inline-block text-sm font-medium text-indigo-600 hover:underline">
        ← Back to team
      </Link>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <>
          <h2 className="mb-4 text-xl font-semibold">{data.employee.full_name}</h2>
          <GapReportView report={data} isOwn={false} onAssign={assign} />
        </>
      )}
    </>
  );
}
