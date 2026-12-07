import { FileText, Inbox } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import client, { errorMessage } from "../../api/client";
import { Button, Card, EmptyState, ErrorBanner, Spinner } from "../../components/ui";
import GradeResult from "./GradeResult";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100";

function SubmissionCard({ submission, onSaved }) {
  const [score, setScore] = useState(submission.score ?? "");
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const id = `s${submission.id}`;

  async function save(e) {
    e.preventDefault();
    const n = Number(score);
    if (score === "" || !Number.isInteger(n) || n < 0 || n > 100) {
      setError("Score must be a whole number from 0 to 100.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await client.patch(`/submissions/${submission.id}/grade`, { score: n, feedback });
      onSaved(res.data);
    } catch (err) {
      setError(errorMessage(err, "Could not save the grade."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">{submission.student_name}</h2>
        <span className="text-xs text-slate-500">
          {submission.submitted_at ? new Date(submission.submitted_at).toLocaleString() : ""}
        </span>
      </div>
      {submission.text && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{submission.text}</p>}
      {submission.filename && (
        <a
          href={`/api/submissions/${submission.id}/download`}
          className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          <FileText className="h-4 w-4" aria-hidden="true" /> {submission.filename}
        </a>
      )}
      <form onSubmit={save} noValidate className="mt-4 space-y-3">
        <div>
          <label htmlFor={`${id}-score`} className="mb-1 block text-sm font-medium text-slate-700">
            Score (0-100)
          </label>
          <input
            id={`${id}-score`}
            type="number"
            min="0"
            max="100"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className={`${inputClass} max-w-[8rem]`}
          />
        </div>
        <div>
          <label htmlFor={`${id}-feedback`} className="mb-1 block text-sm font-medium text-slate-700">
            Feedback
          </label>
          <textarea
            id={`${id}-feedback`}
            rows={3}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className={inputClass}
          />
        </div>
        <ErrorBanner message={error} />
        <Button type="submit" loading={saving}>
          Save grade
        </Button>
      </form>
      {submission.score != null && (
        <div className="mt-4">
          <GradeResult submission={submission} />
        </div>
      )}
    </Card>
  );
}

export default function Grading() {
  const { assignmentId } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await client.get(`/assignments/${assignmentId}/submissions`);
      setItems(res.data);
    } catch (e) {
      setError(errorMessage(e, "Could not load submissions."));
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  useEffect(() => {
    load();
  }, [load]);

  function replace(updated) {
    setItems((prev) => prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)));
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Grade submissions</h1>
        <p className="mt-1 text-sm text-slate-500">Give each student a score and written feedback.</p>
      </div>
      <ErrorBanner message={error} onRetry={load} />
      {!error && items.length === 0 ? (
        <EmptyState icon={Inbox} title="No submissions yet" text="Submissions will appear here once students hand in their work." />
      ) : (
        items.map((s) => <SubmissionCard key={s.id} submission={s} onSaved={replace} />)
      )}
    </div>
  );
}
