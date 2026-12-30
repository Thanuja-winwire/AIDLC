import { Link } from 'react-router-dom';
import { teamApi } from '../../api/endpoints';
import { Card, PageHeader } from '../../ui/Card';
import { EmptyState, ErrorState, Loading, useLoad } from '../../ui/States';

export function TeamPage() {
  const { data, error, loading, reload } = useLoad(teamApi.list);

  return (
    <>
      <PageHeader title="My team" description="Your direct reports. Open a person to review skills and assign training." />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.length === 0 ? (
          <Card>
            <EmptyState title="No direct reports" message="Employees who report to you will appear here." />
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Email</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium">
                      <Link
                        to={`/team/${member.id}`}
                        className="text-indigo-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        {member.full_name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{member.email}</td>
                    <td className="px-6 py-4 text-slate-600">{member.department_name ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
    </>
  );
}
