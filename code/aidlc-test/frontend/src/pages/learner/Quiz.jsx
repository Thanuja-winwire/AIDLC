import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react";

import { getAttemptSummary, getQuiz, submitAttempt } from "../../api/endpoints.js";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Spinner from "../../components/ui/Spinner.jsx";

function ScoreStat({ label, value, testId }) {
  return (
    <div className="rounded-lg bg-slate-50 px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900" data-testid={testId}>
        {value === null || value === undefined ? "—" : `${value}%`}
      </p>
    </div>
  );
}

export default function Quiz() {
  const { courseId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [summary, setSummary] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    setLoadError("");
    try {
      const [quizData, summaryData] = await Promise.all([
        getQuiz(courseId),
        getAttemptSummary(courseId),
      ]);
      setQuiz(quizData);
      setSummary(summaryData);
      setStatus("ready");
    } catch (err) {
      setLoadError(err.message);
      setStatus("error");
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  const select = (questionId, optionId) =>
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      const attempt = await submitAttempt(courseId, answers);
      setResult(attempt);
      setSummary(await getAttemptSummary(courseId));
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const retake = () => {
    setAnswers({});
    setResult(null);
    setSubmitError("");
  };

  if (status === "loading") return <Spinner label="Loading quiz" />;
  if (status === "error") return <ErrorState message={loadError} onRetry={load} />;
  if (!quiz || quiz.questions.length === 0) {
    return (
      <EmptyState
        title="No quiz yet"
        message="This course does not have any questions yet. Check back soon."
      />
    );
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{quiz.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Answer every question. You need {quiz.pass_mark}% to pass, and you can retake the quiz.
        </p>
      </header>

      <Card aria-label="Your scores">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ScoreStat label="Best score" value={summary?.best_score} testId="best-score" />
          <ScoreStat label="Latest score" value={summary?.latest_score} testId="latest-score" />
          <ScoreStat label="Attempts" value={null} testId="attempt-count-placeholder" />
        </div>
        {summary && (
          <p className="mt-3 text-sm text-slate-500" data-testid="attempt-count">
            {summary.attempt_count} attempt{summary.attempt_count === 1 ? "" : "s"} so far
          </p>
        )}
      </Card>

      {result ? (
        <Card role="status" aria-label="Quiz result" className="text-center">
          <span
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
              result.passed ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
            }`}
          >
            {result.passed ? (
              <Trophy className="h-7 w-7" aria-hidden="true" />
            ) : (
              <XCircle className="h-7 w-7" aria-hidden="true" />
            )}
          </span>
          <p className="mt-4 text-4xl font-bold text-slate-900" data-testid="result-score">
            {result.score}%
          </p>
          <div className="mt-2">
            <Badge tone={result.passed ? "success" : "danger"}>
              {result.passed ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {result.passed ? "Passed" : "Failed"}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-slate-500">Pass mark: {result.pass_mark}%</p>
          <Button className="mt-6" onClick={retake}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retake quiz
          </Button>
        </Card>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {quiz.questions.map((question, index) => (
            <Card key={question.id}>
              <fieldset>
                <legend className="text-base font-semibold text-slate-900">
                  {index + 1}. {question.text}
                </legend>
                <div className="mt-4 space-y-2">
                  {question.options.map((option) => {
                    const checked = answers[question.id] === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition focus-within:ring-2 focus-within:ring-brand-600 ${
                          checked
                            ? "border-brand-600 bg-brand-50 text-slate-900"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={option.id}
                          checked={checked}
                          onChange={() => select(question.id, option.id)}
                          className="h-4 w-4 text-brand-600"
                        />
                        {option.text}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </Card>
          ))}

          {submitError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {submitError}
            </p>
          )}

          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {answeredCount} of {quiz.questions.length} answered
            </p>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit answers"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
