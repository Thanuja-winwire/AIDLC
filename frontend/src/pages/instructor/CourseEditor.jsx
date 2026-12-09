import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { instructorApi } from "../../api/endpoints.js";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Input from "../../components/Input.jsx";
import Layout from "../../components/Layout.jsx";
import Spinner from "../../components/Spinner.jsx";

const EMPTY_LESSON = { title: "", content: "", external_url: "" };

export default function CourseEditor() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [details, setDetails] = useState({ title: "", description: "" });
  const [lessonForm, setLessonForm] = useState(EMPTY_LESSON);
  const [editingId, setEditingId] = useState(null);
  const [lessonError, setLessonError] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = useCallback((c) => {
    setCourse(c);
    setDetails({ title: c.title, description: c.description });
  }, []);

  useEffect(() => {
    instructorApi
      .getCourse(courseId)
      .then(apply)
      .catch((e) => setError(e.message));
  }, [courseId, apply]);

  async function run(fn, okMessage) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
      if (okMessage) setNotice(okMessage);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const saveDetails = (e) => {
    e.preventDefault();
    if (!details.title.trim()) {
      setError("Course title is required.");
      return;
    }
    return run(async () => apply(await instructorApi.updateCourse(course.id, details)), "Course saved.");
  };

  const publish = () =>
    run(async () => apply(await instructorApi.publishCourse(course.id)), "Course published.");

  const remove = async () => {
    if (!window.confirm("Delete this course and all of its lessons?")) return;
    await run(async () => {
      await instructorApi.deleteCourse(course.id);
      navigate("/instructor/courses");
    });
  };

  const refresh = async () => apply(await instructorApi.getCourse(course.id));

  const submitLesson = (e) => {
    e.preventDefault();
    if (!lessonForm.title.trim()) {
      setLessonError("Enter a lesson title.");
      return;
    }
    setLessonError("");
    return run(async () => {
      if (editingId) await instructorApi.updateLesson(editingId, lessonForm);
      else await instructorApi.addLesson(course.id, lessonForm);
      setLessonForm(EMPTY_LESSON);
      setEditingId(null);
      await refresh();
    }, editingId ? "Lesson updated." : "Lesson added.");
  };

  const startEdit = (l) => {
    setEditingId(l.id);
    setLessonForm({ title: l.title, content: l.content, external_url: l.external_url || "" });
    setLessonError("");
  };

  const removeLesson = (l) => {
    if (!window.confirm(`Delete lesson "${l.title}"?`)) return;
    return run(async () => {
      await instructorApi.deleteLesson(l.id);
      if (editingId === l.id) {
        setEditingId(null);
        setLessonForm(EMPTY_LESSON);
      }
      await refresh();
    }, "Lesson deleted.");
  };

  const move = (index, delta) => {
    const ids = course.lessons.map((l) => l.id);
    const target = index + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    return run(async () => apply(await instructorApi.reorderLessons(course.id, ids)));
  };

  if (!course) {
    return (
      <Layout>
        {error ? (
          <ErrorState message={error} />
        ) : (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        )}
        <Link to="/instructor/courses" className="mt-4 inline-block text-sm text-brand-600">
          Back to my courses
        </Link>
      </Layout>
    );
  }

  return (
    <Layout>
      <Link to="/instructor/courses" className="text-sm font-medium text-brand-600 hover:underline">
        ← My courses
      </Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{course.title}</h1>
          <span
            data-testid="course-status"
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
              course.is_published
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                : "bg-slate-100 text-slate-600 ring-slate-200"
            }`}
          >
            {course.is_published ? "Published" : "Draft"}
          </span>
        </div>
        <div className="flex gap-2">
          {!course.is_published && (
            <Button onClick={publish} disabled={busy} data-testid="publish-course">
              Publish
            </Button>
          )}
          <Button variant="secondary" className="!text-red-600" onClick={remove} disabled={busy}>
            Delete course
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <ErrorState message={error} data-testid="editor-error" />
        {notice && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            data-testid="editor-notice"
          >
            {notice}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <h2 className="mb-4 text-base font-semibold">Lessons</h2>
            {course.lessons.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500" data-testid="lessons-empty">
                No lessons yet. Add the first one using the form.
              </p>
            ) : (
              <ol className="divide-y divide-slate-100" data-testid="lesson-list">
                {course.lessons.map((l, i) => (
                  <li key={l.id} className="flex items-center gap-3 py-3" data-testid={`lesson-${l.id}`}>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{l.title}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="secondary"
                        className="!px-2 !py-1"
                        aria-label={`Move ${l.title} up`}
                        disabled={busy || i === 0}
                        onClick={() => move(i, -1)}
                      >
                        ↑
                      </Button>
                      <Button
                        variant="secondary"
                        className="!px-2 !py-1"
                        aria-label={`Move ${l.title} down`}
                        disabled={busy || i === course.lessons.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        ↓
                      </Button>
                      <Button variant="secondary" className="!px-2.5 !py-1" onClick={() => startEdit(l)}>
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        className="!px-2.5 !py-1 !text-red-600"
                        onClick={() => removeLesson(l)}
                        aria-label={`Delete ${l.title}`}
                      >
                        Delete
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card>
            <form onSubmit={submitLesson} noValidate className="space-y-4" data-testid="lesson-form">
              <h2 className="text-base font-semibold">{editingId ? "Edit lesson" : "Add a lesson"}</h2>
              <Input
                label="Title"
                value={lessonForm.title}
                error={lessonError}
                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                data-testid="lesson-title"
              />
              <Input
                label="Content"
                value={lessonForm.content}
                onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                data-testid="lesson-content"
              />
              <Input
                label="External link (optional)"
                placeholder="https://"
                value={lessonForm.external_url}
                onChange={(e) => setLessonForm({ ...lessonForm, external_url: e.target.value })}
                data-testid="lesson-url"
              />
              <div className="flex gap-2">
                <Button type="submit" loading={busy} data-testid="lesson-submit">
                  {editingId ? "Save lesson" : "Add lesson"}
                </Button>
                {editingId && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setEditingId(null);
                      setLessonForm(EMPTY_LESSON);
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Card>
        </div>

        <Card className="h-fit lg:col-span-2">
          <form onSubmit={saveDetails} noValidate className="space-y-4" data-testid="details-form">
            <h2 className="text-base font-semibold">Course details</h2>
            <Input
              label="Title"
              value={details.title}
              onChange={(e) => setDetails({ ...details, title: e.target.value })}
              data-testid="detail-title"
            />
            <Input
              label="Description"
              value={details.description}
              onChange={(e) => setDetails({ ...details, description: e.target.value })}
              data-testid="detail-description"
            />
            <Button type="submit" loading={busy} className="w-full" data-testid="save-details">
              Save details
            </Button>
          </form>
        </Card>
      </div>
    </Layout>
  );
}
