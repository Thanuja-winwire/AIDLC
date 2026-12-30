import { catalogApi } from '../../api/endpoints';
import { Badge } from '../../ui/Badge';
import { Card, PageHeader } from '../../ui/Card';
import { EmptyState, ErrorState, Loading, useLoad } from '../../ui/States';

export function CatalogPage() {
  const { data, error, loading, reload } = useLoad(catalogApi.programs);

  return (
    <>
      <PageHeader title="Training catalog" description="Programs available at your company." />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.length === 0 ? (
          <Card>
            <EmptyState title="The catalog is empty" message="No training programs have been published yet." />
          </Card>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {data.map((program) => (
              <li key={program.id}>
                <Card className="h-full p-6 transition hover:shadow-md">
                  <h2 className="text-base font-semibold">{program.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{program.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {program.skills.length === 0 ? (
                      <span className="text-xs text-slate-400">No skills linked</span>
                    ) : (
                      program.skills.map((s) => (
                        <Badge key={s.id} tone="accent">
                          {s.name}
                        </Badge>
                      ))
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ))}
    </>
  );
}
