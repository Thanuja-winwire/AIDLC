import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Circle, ExternalLink, Lock, AlertTriangle, Loader2 } from "lucide-react";
import { getLearnCourse, completeLesson } from "../../api/endpoints.js";
import ProgressBar from "../../components/ui/ProgressBar.jsx";

export default function LessonView() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const [forbidden, setForbidden] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCourse(null);
    setError(null);
    setForbidden(false);
    getLearnCourse(courseId)
      .then((c) => {
        setCourse(c);
        const first = c.lessons.find((l) => !l.completed) || c.lessons[0];
        setActiveId(first ? first.id : null);
      })
      .catch((e) => {
        if (e?.status === 403) setForbidden(true);
        else setError(e?.message || "Could not load this course.");
      });
  }, [courseId]);

  if (forbidden) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 text-center">
        <Lock className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-semibold text-slate-900">You are not enrolled in this course</h1>
        <p className="mt-1 text-sm text-slate-500">Enroll first to access its lessons.</p>
        <Link to="/courses" className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline">Browse courses</Link>
      </section>
    );
  }
  if (error) {
    return (
      <div role="alert" className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" /> {error}
      </div>
    );
  }
  if (!course) {
    return (
      <div role="status" className="flex items-center justify-center gap-2 py-16 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Loading lessons…
      </div>
    );
  }

  const active = course.lessons.find((l) => l.id === activeId);

  const markComplete = async () => {
    if (!active || busy) return;
    setBusy(true);
    try {
      const res = await completeLesson(active.id);
      setCourse((c) => ({
        ...c,
        percent_complete: res.percent_complete,
        completed_lessons: res.completed_lessons,
        total_lessons: res.total_lessons,
        lessons: c.lessons.map((l) => (l.id === active.id ? { ...l, completed: true } : l)),
      }));
    } catch (e) {
      setError(e?.message || "Could not mark the lesson complete.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/my-courses" className="text-sm text-brand-600 hover:underline">← My courses</Link>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">{course.title}</h1>
      <div className="mt-3 max-w-md">
        <ProgressBar percent={course.percent_complete} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[16rem_1fr]">
        <nav aria-label="Lessons">
          <ol className="space-y-1">
            {course.lessons.map((l) => (
              <li key={l.id}>
                <button
                  onClick={() => setActiveId(l.id)}
                  aria-current={l.id === activeId ? "true" : undefined}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                    l.id === activeId ? "bg-brand-50 font-medium text-brand-700" : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {l.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-label="Completed" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  )}
                  {l.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {active ? (
            <>
              <h2 className="text-lg font-semibold text-slate-900">{active.title}</h2>
              <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{active.content}</div>
              {active.external_url && (
                <a href={active.external_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
                  Open resource <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <div className="mt-6">
                <button
                  onClick={markComplete}
                  disabled={active.completed || busy}
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {active.completed ? "Completed" : busy ? "Saving…" : "Mark as complete"}
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">This course has no lessons yet.</p>
          )}
        </article>
      </div>
    </section>
  );
}
