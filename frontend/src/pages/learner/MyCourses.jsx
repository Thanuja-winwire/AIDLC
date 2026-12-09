import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, AlertTriangle, Loader2 } from "lucide-react";
import { getMyCourses } from "../../api/endpoints.js";
import ProgressBar from "../../components/ui/ProgressBar.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";

export default function MyCourses() {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    setCourses(null);
    getMyCourses()
      .then(setCourses)
      .catch((e) => setError(e?.message || "Could not load your courses."));
  };

  useEffect(load, []);

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900">My courses</h1>
      <p className="mt-1 text-sm text-slate-500">Pick up where you left off and track your progress.</p>

      <div className="mt-6">
        {error && (
          <div role="alert" className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" /> {error}
            </span>
            <button onClick={load} className="rounded-lg border border-red-300 px-3 py-1 font-medium hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-400">
              Retry
            </button>
          </div>
        )}

        {!error && courses === null && (
          <div role="status" className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Loading your courses…
          </div>
        )}

        {!error && courses && courses.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="No courses yet"
            message="Enroll in a course from the catalog to start learning."
            action={
              <Link to="/courses" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500">
                Browse courses
              </Link>
            }
          />
        )}

        {!error && courses && courses.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2">
            {courses.map((c) => (
              <li key={c.course_id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
                <h2 className="text-base font-semibold text-slate-900">{c.title}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {c.completed_lessons} of {c.total_lessons} lessons completed
                </p>
                <div className="mt-4">
                  <ProgressBar percent={c.percent_complete} label={`${c.title} progress`} />
                </div>
                <Link
                  to={`/learn/${c.course_id}`}
                  className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {c.percent_complete > 0 ? "Continue" : "Start"}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
