import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getRoster } from "../../api/instructor.js";

function Notice({ tone, title, children }) {
  const tones = {
    error: "border-red-200 bg-red-50 text-red-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    neutral: "border-slate-200 bg-white text-slate-600",
  };
  return (
    <div role={tone === "neutral" ? "status" : "alert"} className={`rounded-lg border p-8 text-center shadow-sm ${tones[tone]}`}>
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 text-sm">{children}</p>
    </div>
  );
}

function ProgressBar({ percent }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-2 w-32 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${value}%` }} />
      </div>
      <span className="w-10 text-sm tabular-nums text-slate-700">{value}%</span>
    </div>
  );
}

function CertificateBadge({ issued }) {
  return issued ? (
    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
      ✓ Issued
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
      Not issued
    </span>
  );
}

const NO_ACCESS_TEXT = "You do not have access to this course. Only the instructor who owns a course can see its roster.";
const MISSING_TEXT = "This course does not exist or was removed.";
const ERROR_TEXT = "Something went wrong. Please try again.";
const EMPTY_TEXT = "Nobody has enrolled in this course. Learners will appear here once they do.";

export default function Roster() {
  const { id } = useParams();
  const [state, setState] = useState({ status: "loading", rows: [] });

  useEffect(() => {
    let active = true;
    setState({ status: "loading", rows: [] });
    getRoster(id)
      .then((rows) => active && setState({ status: "ready", rows }))
      .catch((err) => {
        if (!active) return;
        if (err.status === 403) setState({ status: "forbidden", rows: [] });
        else if (err.status === 404) setState({ status: "missing", rows: [] });
        else setState({ status: "error", rows: [], message: err.message });
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Learner progress</h1>
        <p className="mt-1 text-sm text-slate-500">Everyone enrolled in this course, with their progress and results.</p>
      </header>

      {state.status === "loading" && (
        <div role="status" className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
          Loading learners…
        </div>
      )}

      {state.status === "forbidden" && (
        <Notice tone="warning" title="No access">
          {NO_ACCESS_TEXT}
        </Notice>
      )}

      {state.status === "missing" && (
        <Notice tone="neutral" title="Course not found">
          {MISSING_TEXT}
        </Notice>
      )}

      {state.status === "error" && (
        <Notice tone="error" title="Could not load the roster">
          {state.message || ERROR_TEXT}
        </Notice>
      )}

      {state.status === "ready" && state.rows.length === 0 && (
        <Notice tone="neutral" title="No learners yet">
          {EMPTY_TEXT}
        </Notice>
      )}

      {state.status === "ready" && state.rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Learner</th>
                <th scope="col" className="px-4 py-3">Progress</th>
                <th scope="col" className="px-4 py-3">Best score</th>
                <th scope="col" className="px-4 py-3">Certificate</th>
                <th scope="col" className="px-4 py-3">Enrolled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.rows.map((row) => (
                <tr key={row.user_id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-slate-900">{row.full_name}</div>
                    <div className="text-xs text-slate-500">{row.email}</div>
                  </td>
                  <td className="px-4 py-3"><ProgressBar percent={row.percent_complete} /></td>
                  <td className="px-4 py-3 text-sm tabular-nums text-slate-700">
                    {row.best_score === null || row.best_score === undefined ? "—" : `${Math.round(row.best_score)}%`}
                  </td>
                  <td className="px-4 py-3"><CertificateBadge issued={row.certificate_issued} /></td>
                  <td className="px-4 py-3 text-sm text-slate-500">
                    {row.enrolled_at ? new Date(row.enrolled_at).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
