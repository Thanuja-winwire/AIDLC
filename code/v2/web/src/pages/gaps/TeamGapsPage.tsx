import { gapsApi } from '../../api/endpoints';
import { ErrorState, Loading, useLoad } from '../../ui/States';
import { GapOverviewView } from './GapOverviewView';

export function TeamGapsPage() {
  const { data, error, loading, reload } = useLoad(gapsApi.team);
  return (
    <>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <GapOverviewView
          overview={data}
          personPath={(id) => `/gaps/team/${id}`}
          emptyMessage="No direct reports"
        />
      )}
    </>
  );
}
