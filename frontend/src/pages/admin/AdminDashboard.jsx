import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTotals } from "../../api/admin.js";
import { Card, ErrorState, Spinner } from "../../components/ui/index.jsx";

const TILES = [
  ["users", "Users"],
  ["courses", "Courses"],
  ["enrollments", "Enrollments"],
  ["certificates", "Certificates issued"],
];

export default function AdminDashboard() {
  const [totals, setTotals] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    getTotals().then(setTotals).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Administration</h1>
          <p className="mt-1 text-sm text-slate-500">Platform totals at a glance.</p>
        </div>
        <nav aria-label="Admin sections" className="flex gap-3 text-sm font-medium text-indigo-700">
          <Link to="/admin/users" className="hover:underline">Manage users</Link>
          <Link to="/admin/courses" className="hover:underline">Manage courses</Link>
        </nav>
      </div>
      {error && <ErrorState message={error} onRetry={load} />}
      {!error && !totals && <Spinner label="Loading totals" />}
      {totals && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {TILES.map(([key, label]) => (
            <Card key={key}>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight" data-testid={`total-${key}`}>
                {totals[key]}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
