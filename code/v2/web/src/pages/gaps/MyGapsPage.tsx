import { gapsApi } from '../../api/endpoints';
import { ErrorState, Loading, useLoad } from '../../ui/States';
import { GapReportView } from './GapReportView';

export function MyGapsPage() {
  const { data, error, loading, reload } = useLoad(gapsApi.mine);
  return (
    <>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && <GapReportView report={data} isOwn />}
    </>
  );
}
