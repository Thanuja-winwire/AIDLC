import { meApi } from '../../api/endpoints';
import { STATUS_LABELS, type ProgressSummary, type Status } from '../../api/types';
import { Card, PageHeader } from '../../ui/Card';
import { EmptyState, ErrorState, Loading, useLoad } from '../../ui/States';

const BAR_COLORS: Record<Status, string> = {
  not_started: 'bg-slate-300',
  in_progress: 'bg-amber-400',
  completed: 'bg-emerald-500',
};

const ORDER: Status[] = ['completed', 'in_progress', 'not_started'];

/** Totals and a stacked bar for one person's training. Also used on the team member page. */
export function ProgressOverview({ summary }: { summary: ProgressSummary }) {
  const percent = summary.total === 0 ? 0 : Math.round((summary.completed / summary.total) * 100);
  return (
    <Card className="p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Completed</p>
          <p className="text-4xl font-bold tracking-tight text-slate-900">{percent}%</p>
        </div>
        <p className="text-sm text-slate-500">
          {summary.completed} of {summary.total} programs
        </p>
      </div>
      <div
        role="img"
        aria-label={`${summary.completed} completed, ${summary.in_progress} in progress, ${summary.not_started} not started`}
        className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-100"
      >
        {ORDER.map((status) =>
          summary[status] > 0 ? (
            <div
              key={status}
              className={`${BAR_COLORS[status]} transition-all`}
              style={{ width: `${(summary[status] / summary.total) * 100}%` }}
            />
          ) : null,
        )}
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-4">
        {ORDER.map((status) => (
          <div key={status} className="rounded-lg bg-slate-50 px-4 py-3">
            <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${BAR_COLORS[status]}`} />
              {STATUS_LABELS[status]}
            </dt>
            <dd className="mt-1 text-2xl font-semibold">{summary[status]}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function ProgressPage() {
  const { data, error, loading, reload } = useLoad(meApi.progress);

  return (
    <>
      <PageHeader title="My progress" description="Where you stand on the training assigned to you." />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.total === 0 ? (
          <Card>
            <EmptyState
              title="No training assigned yet"
              message="When a manager assigns you a program, your progress will show up here."
            />
          </Card>
        ) : (
          <ProgressOverview summary={data} />
        ))}
    </>
  );
}
