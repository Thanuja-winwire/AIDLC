import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { instructorApi } from "../../api/endpoints.js";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Input from "../../components/Input.jsx";
import Layout from "../../components/Layout.jsx";
import Spinner from "../../components/Spinner.jsx";

export default function InstructorCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [titleError, setTitleError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setCourses(await instructorApi.listCourses());
    } catch (e) {
      setError(e.message);
      setCourses([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onCreate(e) {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError("Enter a course title.");
      return;
    }
    setTitleError("");
    setSaving(true);
    setError("");
    try {
      const course = await instructorApi.createCourse({ title, description });
      navigate(`/instructor/courses/${course.id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function onDelete(course) {
    if (!window.confirm(`Delete "${course.title}" and all of its lessons?`)) return;
    try {
      await instructorApi.deleteCourse(course.id);
      setCourses((list) => list.filter((c) => c.id !== course.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">My courses</h1>
        <p className="mt-1 text-sm text-slate-500">Create, publish and maintain your courses.</p>
      </div>
      <ErrorState message={error} data-testid="courses-error" />

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {courses === null ? (
            <div className="flex justify-center py-16" data-testid="courses-loading">
              <Spinner />
            </div>
          ) : courses.length === 0 ? (
            <Card>
              <div className="py-6 text-center" data-testid="courses-empty">
                <p className="text-base font-semibold text-slate-800">No courses yet</p>
                <p className="mt-1 text-sm text-slate-500">
                  Use the form to create your first course, then add lessons and publish it.
                </p>
              </div>
            </Card>
          ) : (
            courses.map((c) => (
              <Card key={c.id} data-testid={`course-${c.id}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-base font-semibold">{c.title}</h2>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                          c.is_published
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            : "bg-slate-100 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {c.is_published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.description}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {c.lesson_count} {c.lesson_count === 1 ? "lesson" : "lessons"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/instructor/courses/${c.id}`}
                      className="inline-flex items-center rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
                    >
                      Edit
                    </Link>
                    <Button
                      variant="secondary"
                      className="!py-1.5 !text-red-600"
                      onClick={() => onDelete(c)}
                      data-testid={`delete-course-${c.id}`}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        <Card>
          <form onSubmit={onCreate} noValidate className="space-y-4" data-testid="create-course-form">
            <h2 className="text-base font-semibold">New course</h2>
            <Input
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={titleError}
              data-testid="course-title"
            />
            <Input
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              data-testid="course-description"
            />
            <Button type="submit" loading={saving} className="w-full" data-testid="create-course">
              Create course
            </Button>
          </form>
        </Card>
      </div>
    </Layout>
  );
}
