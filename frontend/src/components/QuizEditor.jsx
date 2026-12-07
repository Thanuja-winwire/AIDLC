import { Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import client, { errorMessage } from "../api/client";
import { Button, Card, EmptyState, ErrorBanner, Field, Spinner } from "./ui";

const blankQuestion = () => ({ text: "", options: ["", ""], correct_index: 0 });

export default function QuizEditor({ courseId }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null); // null = new quiz
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await client.get(`/courses/${courseId}/quizzes`);
      setQuizzes(res.data);
    } catch (e) {
      setError(errorMessage(e, "Could not load quizzes."));
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    setEditingId(null);
    setTitle("");
    setQuestions([blankQuestion()]);
    setError("");
    setOpen(true);
  }

  async function startEdit(id) {
    try {
      const res = await client.get(`/quizzes/${id}`);
      setEditingId(id);
      setTitle(res.data.title);
      setQuestions(res.data.questions.map(({ text, options, correct_index }) => ({ text, options, correct_index })));
      setError("");
      setOpen(true);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  function updateQuestion(i, patch) {
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }

  function updateOption(qi, oi, value) {
    updateQuestion(qi, { options: questions[qi].options.map((o, idx) => (idx === oi ? value : o)) });
  }

  function addOption(qi) {
    if (questions[qi].options.length < 6) updateQuestion(qi, { options: [...questions[qi].options, ""] });
  }

  function removeOption(qi, oi) {
    const q = questions[qi];
    if (q.options.length <= 2) return;
    const correct = q.correct_index === oi ? 0 : q.correct_index > oi ? q.correct_index - 1 : q.correct_index;
    updateQuestion(qi, { options: q.options.filter((_, idx) => idx !== oi), correct_index: correct });
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = { title, questions };
      if (editingId) await client.put(`/quizzes/${editingId}`, body);
      else await client.post(`/courses/${courseId}/quizzes`, body);
      setOpen(false);
      await load();
    } catch (err) {
      setError(errorMessage(err, "Could not save the quiz."));
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    try {
      await client.delete(`/quizzes/${id}`);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Quizzes</h2>
        {!open && (
          <Button onClick={startNew}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New quiz
          </Button>
        )}
      </div>
      <ErrorBanner message={error} />

      {open ? (
        <form onSubmit={save} className="space-y-4">
          <Card>
            <Field id="quiz-title" label="Quiz title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </Card>
          {questions.map((q, qi) => (
            <Card key={qi} className="space-y-3">
              <Field
                id={`q-text-${qi}`}
                label={`Question ${qi + 1}`}
                value={q.text}
                onChange={(e) => updateQuestion(qi, { text: e.target.value })}
                required
              />
              <fieldset>
                <legend className="mb-1 text-sm font-medium text-slate-700">Options (select the correct one)</legend>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qi}`}
                        aria-label={`Mark option ${oi + 1} correct`}
                        checked={q.correct_index === oi}
                        onChange={() => updateQuestion(qi, { correct_index: oi })}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <input
                        aria-label={`Option ${oi + 1} of question ${qi + 1}`}
                        value={opt}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                        required
                        className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeOption(qi, oi)}
                        disabled={q.options.length <= 2}
                        aria-label={`Remove option ${oi + 1}`}
                        className="rounded p-1 text-slate-400 hover:text-red-600 disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </fieldset>
              <div className="flex items-center justify-between">
                <Button type="button" variant="secondary" onClick={() => addOption(qi)} disabled={q.options.length >= 6}>
                  Add option
                </Button>
                {questions.length > 1 && (
                  <Button type="button" variant="secondary" onClick={() => setQuestions((qs) => qs.filter((_, i) => i !== qi))}>
                    Remove question
                  </Button>
                )}
              </div>
            </Card>
          ))}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => setQuestions((qs) => [...qs, blankQuestion()])}>
              Add question
            </Button>
            <Button type="submit" loading={saving}>
              Save quiz
            </Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : quizzes.length === 0 ? (
        <EmptyState title="No quizzes yet" text="Create a multiple-choice quiz for this course." />
      ) : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {quizzes.map((qz) => (
            <li key={qz.id} className="flex items-center justify-between px-4 py-3">
              <span className="text-sm font-medium text-slate-800">{qz.title}</span>
              <span className="flex gap-2">
                <Button variant="secondary" onClick={() => startEdit(qz.id)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => remove(qz.id)}>
                  Delete
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
