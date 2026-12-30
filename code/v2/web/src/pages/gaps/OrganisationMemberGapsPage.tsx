import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gapsApi } from '../../api/endpoints';
import { ErrorState, Loading, useLoad } from '../../ui/States';
import { GapReportView } from './GapReportView';

export function OrganisationMemberGapsPage() {
  const { userId } = useParams();
  const id = Number(userId);
  const load = useCallback(() => gapsApi.organisationMember(id), [id]);
  const { data, error, loading, reload } = useLoad(load);

  return (
    <>
      <Link
        to="/gaps/organisation"
        className="mb-4 inline-block text-sm font-medium text-indigo-600 hover:underline"
      >
        ← Back to organisation
      </Link>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <>
          <h2 className="mb-4 text-xl font-semibold">{data.employee.full_name}</h2>
          <GapReportView report={data} isOwn={false} />
        </>
      )}
    </>
  );
}
