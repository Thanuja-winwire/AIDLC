import { gapsApi } from '../../api/endpoints';
import { ErrorState, Loading, useLoad } from '../../ui/States';
import { GapOverviewView } from './GapOverviewView';

export function OrganisationGapsPage() {
  const { data, error, loading, reload } = useLoad(gapsApi.organisation);
  return (
    <>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <GapOverviewView
          overview={data}
          personPath={(id) => `/gaps/organisation/${id}`}
          emptyMessage="No people yet"
        />
      )}
    </>
  );
}
