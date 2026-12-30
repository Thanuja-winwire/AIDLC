import { Link } from 'react-router-dom';
import type { GapOverview, PersonGapRow } from '../../api/types';
import { Badge } from '../../ui/Badge';
import { Card } from '../../ui/Card';
import { EmptyState } from '../../ui/States';

interface Props {
  overview: GapOverview;
  personPath: (userId: number) => string;
  /** Shown when there are no people at all, e.g. "No direct reports". */
  emptyMessage: string;
}

const REASONS: Record<string, string> = {
  no_job_role: 'No job role',
  no_required_skills: 'No required skills',
};

function result(row: PersonGapRow) {
  if (row.gap_count === 0) {
    return (
      <Badge tone="success">
        <span aria-hidden="true" className="mr-1">✓</span>All met
      </Badge>
    );
  }
  return (
    <Badge tone="warning">
      <span aria-hidden="true" className="mr-1">!</span>
      {row.gap_count} of {row.required_count} gaps
    </Badge>
  );
}

export function GapOverviewView({ overview, personPath, emptyMessage }: Props) {
  const { summary, people } = overview;

  if (people.length === 0) {
    return (
      <Card>
        <EmptyState title={emptyMessage} message="People will appear here once there is someone to compare." />
      </Card>
    );
  }

  const compared = people.filter((row) => row.state === 'compared');
  const notCompared = people.filter((row) => row.state !== 'compared');

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Meeting all requirements
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {summary.meeting_all} of {summary.people_compared}
          </p>
          <p className="mt-1 text-sm text-slate-500">people compared</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Most often short</p>
          {summary.common_gaps.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No skill is short for anyone.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {summary.common_gaps.map((gap) => (
                <li key={gap.skill_id} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{gap.skill_name}</span>
                  <span className="text-slate-500">
                    {gap.people_short} {gap.people_short === 1 ? 'person' : 'people'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {compared.length === 0 ? (
        <Card>
          <EmptyState title="Nobody to compare yet" message="People need a job role with required skills." />
        </Card>
      ) : (
        <>
          {summary.meeting_all === summary.people_compared && (
            <p className="text-sm font-medium text-emerald-700">
              Everyone compared meets their requirements.
            </p>
          )}
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Job role</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {compared.map((row) => (
                  <tr key={row.user_id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium">
                      <Link
                        to={personPath(row.user_id)}
                        className="text-indigo-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        {row.full_name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{row.job_role_name ?? '—'}</td>
                    <td className="px-6 py-4">{result(row)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      {notCompared.length > 0 && (
        <Card>
          <h2 className="border-b border-slate-100 px-6 py-4 text-base font-semibold">Not compared</h2>
          <ul className="divide-y divide-slate-100">
            {notCompared.map((row) => (
              <li key={row.user_id} className="flex items-center justify-between px-6 py-3 text-sm">
                <span className="font-medium">{row.full_name}</span>
                <span className="text-slate-500">{REASONS[row.state] ?? ''}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
