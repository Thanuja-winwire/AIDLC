import { CheckCircle2, ClipboardList, History } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import client, { errorMessage } from "../../api/client";
import { Badge, Button, Card, EmptyState, ErrorBanner, ProgressBar, Spinner } from "../../components/ui";

export default function QuizTake() {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [q, h] = await Promise.all([client.get(`/quizzes/${quizId}`), client.get(`/quizzes/${quizId}/attempts`)]);
      setQuiz(q.data);
      setAttempts(h.data);
    } catch (e) {
      setError(errorMessage(e, "Could not load this quiz."));
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      // Unanswered questions are sent as -1 and graded wrong.
      const payload = quiz.questions.map((q) => (answers[q.id] ?? -1));
      const res = await client.post(`/quizzes/${quizId}/attempts`, { answers: payload });
      setResult(res.data);
      setAttempts((prev) => [res.data, ...prev]);
    } catch (err) {
      setError(errorMessage(err, "Could not submit your answers."));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }
  if (!quiz) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{quiz.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{quiz.questions.length} questions. Pick one answer for each.</p>
      </div>
      <ErrorBanner message={error} />

      {result && (
        <Card className="border-green-200 bg-green-50">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-600" aria-hidden="true" />
            <div className="flex-1">
              <p className="text-lg font-semibold text-slate-900" data-testid="score">
                You scored {result.score} / {result.total} ({result.percent}%)
              </p>
              <div className="mt-2">
                <ProgressBar percent={result.percent} />
              </div>
            </div>
          </div>
        </Card>
      )}

      {quiz.questions.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No questions yet" text="This quiz has no questions." />
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {quiz.questions.map((q, qi) => (
            <Card key={q.id}>
              <fieldset>
                <legend className="text-base font-medium text-slate-900">
                  {qi + 1}. {q.text}
                </legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, oi) => (
                    <label
                      key={oi}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"
                    >
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={oi}
                        checked={answers[q.id] === oi}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </fieldset>
            </Card>
          ))}
          <Button type="submit" loading={submitting}>
            Submit answers
          </Button>
        </form>
      )}

      <section aria-labelledby="history-title">
        <h2 id="history-title" className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <History className="h-5 w-5 text-slate-500" aria-hidden="true" /> Attempt history
        </h2>
        {attempts.length === 0 ? (
          <EmptyState icon={History} title="No attempts yet" text="Your scores will appear here after you submit." />
        ) : (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {attempts.map((a) => (
              <li key={a.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="text-slate-600">
                  {a.created_at ? new Date(a.created_at).toLocaleString() : `Attempt #${a.id}`}
                </span>
                <Badge tone={a.percent >= 50 ? "green" : "amber"}>
                  {a.score} / {a.total} ({a.percent}%)
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
