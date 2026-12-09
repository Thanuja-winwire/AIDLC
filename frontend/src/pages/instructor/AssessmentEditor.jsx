import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getAssessment, saveAssessment } from "../../api/endpoints.js";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Input from "../../components/Input.jsx";
import Layout from "../../components/Layout.jsx";
import Spinner from "../../components/Spinner.jsx";

const blankOption = (correct = false) => ({ text: "", is_correct: correct });
const blankQuestion = () => ({ text: "", options: [blankOption(true), blankOption()] });

function validate(form) {
  if (!form.title.trim()) return "Give the assessment a title.";
  const mark = Number(form.pass_mark);
  if (form.pass_mark === "" || !Number.isInteger(mark) || mark < 0 || mark > 100)
    return "Pass mark must be a whole number from 0 to 100.";
  for (let i = 0; i < form.questions.length; i++) {
    const q = form.questions[i];
    const n = i + 1;
    if (!q.text.trim()) return `Question ${n} needs text.`;
    if (q.options.length < 2) return `Question ${n} needs at least 2 options.`;
    if (q.options.some((o) => !o.text.trim())) return `Every option in question ${n} needs text.`;
    if (q.options.filter((o) => o.is_correct).length !== 1)
      return `Question ${n} needs exactly one correct option.`;
  }
  return null;
}

export default function AssessmentEditor() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    getAssessment(id)
      .then((a) => {
        if (!active) return;
        setForm({
          title: a.title,
          pass_mark: String(a.pass_mark),
          questions: a.questions.map((q) => ({
            text: q.text,
            options: q.options.map((o) => ({ text: o.text, is_correct: o.is_correct })),
          })),
        });
      })
      .catch((e) => {
        if (!active) return;
        if (e.status === 404) setForm({ title: "", pass_mark: "70", questions: [blankQuestion()] });
        else setLoadError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const update = (fn) => {
    setSaved(false);
    setForm((f) => fn(structuredClone(f)));
  };

  const setCorrect = (qi, oi) =>
    update((f) => {
      f.questions[qi].options.forEach((o, i) => (o.is_correct = i === oi));
      return f;
    });

  const removeOption = (qi, oi) =>
    update((f) => {
      const q = f.questions[qi];
      const wasCorrect = q.options[oi].is_correct;
      q.options.splice(oi, 1);
      if (wasCorrect && q.options.length) q.options[0].is_correct = true;
      return f;
    });

  async function save(e) {
    e.preventDefault();
    const problem = validate(form);
    if (problem) {
      setError(problem);
      setSaved(false);
      return;
    }
    setError("");
    setSaving(true);
    try {
      const a = await saveAssessment(id, {
        title: form.title.trim(),
        pass_mark: Number(form.pass_mark),
        questions: form.questions.map((q) => ({
          text: q.text.trim(),
          options: q.options.map((o) => ({ text: o.text.trim(), is_correct: o.is_correct })),
        })),
      });
      setForm((f) => ({ ...f, title: a.title, pass_mark: String(a.pass_mark) }));
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-3xl">
        <Link to={`/instructor/courses/${id}`} className="text-sm font-medium text-brand-600 hover:text-brand-700">
          ← Back to course
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">Assessment</h1>
        <p className="mt-1 text-sm text-slate-500">
          One multiple-choice assessment per course. Mark exactly one correct answer for each question.
        </p>

        {loadError ? (
          <div className="mt-6">
            <ErrorState message={loadError} />
          </div>
        ) : !form ? (
          <div className="mt-16 flex justify-center" data-testid="assessment-loading">
            <Spinner />
          </div>
        ) : (
          <form onSubmit={save} className="mt-6 space-y-5" data-testid="assessment-form" noValidate>
            <Card className="grid gap-4 !p-6 sm:grid-cols-[1fr_9rem]">
              <Input
                label="Title"
                value={form.title}
                data-testid="assessment-title"
                onChange={(e) => update((f) => ({ ...f, title: e.target.value }))}
              />
              <Input
                label="Pass mark (%)"
                type="number"
                min="0"
                max="100"
                value={form.pass_mark}
                data-testid="assessment-pass-mark"
                onChange={(e) => update((f) => ({ ...f, pass_mark: e.target.value }))}
              />
            </Card>

            {form.questions.length === 0 && (
              <Card className="!p-8 text-center" data-testid="no-questions">
                <p className="font-medium text-slate-800">No questions yet</p>
                <p className="mt-1 text-sm text-slate-500">Add your first question to get started.</p>
              </Card>
            )}

            {form.questions.map((q, qi) => (
              <Card key={qi} className="!p-6" data-testid={`question-${qi}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className="mt-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-50 px-2 text-xs font-semibold text-brand-700">
                    {qi + 1}
                  </span>
                  <div className="flex-1">
                    <Input
                      label="Question"
                      value={q.text}
                      data-testid={`question-text-${qi}`}
                      onChange={(e) =>
                        update((f) => {
                          f.questions[qi].text = e.target.value;
                          return f;
                        })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="mt-7 text-sm font-medium text-red-600 hover:text-red-700"
                    data-testid={`remove-question-${qi}`}
                    onClick={() =>
                      update((f) => {
                        f.questions.splice(qi, 1);
                        return f;
                      })
                    }
                  >
                    Remove
                  </button>
                </div>

                <fieldset className="mt-4 space-y-2.5">
                  <legend className="mb-1 text-sm font-medium text-slate-700">
                    Options <span className="font-normal text-slate-500">(select the correct one)</span>
                  </legend>
                  {q.options.map((o, oi) => (
                    <div key={oi} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name={`correct-${qi}`}
                        checked={o.is_correct}
                        aria-label={`Mark option ${oi + 1} of question ${qi + 1} correct`}
                        data-testid={`correct-${qi}-${oi}`}
                        className="h-4 w-4 border-slate-300 text-brand-600 focus:ring-brand-500"
                        onChange={() => setCorrect(qi, oi)}
                      />
                      <input
                        value={o.text}
                        placeholder={`Option ${oi + 1}`}
                        aria-label={`Option ${oi + 1} of question ${qi + 1}`}
                        data-testid={`option-text-${qi}-${oi}`}
                        className="block flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                        onChange={(e) =>
                          update((f) => {
                            f.questions[qi].options[oi].text = e.target.value;
                            return f;
                          })
                        }
                      />
                      <button
                        type="button"
                        className="text-sm text-slate-500 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={q.options.length <= 2}
                        aria-label={`Remove option ${oi + 1} of question ${qi + 1}`}
                        data-testid={`remove-option-${qi}-${oi}`}
                        onClick={() => removeOption(qi, oi)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </fieldset>
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-4 !py-1.5"
                  data-testid={`add-option-${qi}`}
                  onClick={() =>
                    update((f) => {
                      f.questions[qi].options.push(blankOption());
                      return f;
                    })
                  }
                >
                  + Add option
                </Button>
              </Card>
            ))}

            <Button
              type="button"
              variant="secondary"
              data-testid="add-question"
              onClick={() =>
                update((f) => {
                  f.questions.push(blankQuestion());
                  return f;
                })
              }
            >
              + Add question
            </Button>

            <ErrorState message={error} data-testid="assessment-error" />
            {saved && (
              <div
                role="status"
                data-testid="assessment-saved"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                Assessment saved.
              </div>
            )}

            <div className="flex justify-end border-t border-slate-200 pt-5">
              <Button type="submit" loading={saving} data-testid="assessment-save">
                Save assessment
              </Button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
}
