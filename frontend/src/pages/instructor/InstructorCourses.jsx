import { BookPlus, Eye, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { instructorCoursesApi as coursesApi } from "../../api/instructorCoursesApi.js";
import { IAlert, IBadge, IButton, ICard, ISpinner } from "./instructorUi.jsx";

export default function InstructorCourses() {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      setCourses(await coursesApi.listMine());
    } catch (e) {
      setError(e.message);
      setCourses([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function publish(course) {
    setBusyId(course.id);
    setError("");
    try {
      const updated = await coursesApi.update(course.id, { status: "published" });
      setCourses((list) => list.map((c) => (c.id === course.id ? updated : c)));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(course) {
    if (!window.confirm(`Delete "${course.title}"? This cannot be undone.`)) return;
    setBusyId(course.id);
    setError("");
    try {
      await coursesApi.remove(course.id);
      setCourses((list) => list.filter((c) => c.id !== course.id));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My courses</h1>
          <p className="mt-1 text-sm text-slate-500">Create, publish and manage the courses you teach.</p>
        </div>
        <Link to="/instructor/courses/new">
          <IButton>
            <BookPlus size={16} /> New course
          </IButton>
        </Link>
      </div>

      {error && (
        <div className="mb-4">
          <IAlert>{error}</IAlert>
        </div>
      )}

      {courses === null ? (
        <ISpinner label="Loading courses" />
      ) : courses.length === 0 ? (
        <ICard className="px-6 py-16 text-center">
          <h2 className="text-base font-semibold">No courses yet</h2>
          <p className="mt-1 text-sm text-slate-500">Start by creating your first course. It stays a draft until you publish it.</p>
        </ICard>
      ) : (
        <ul className="space-y-3">
          {courses.map((course) => (
            <li key={course.id}>
              <ICard className="flex items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <h2 className="truncate text-base font-semibold">{course.title}</h2>
                    <IBadge tone={course.status === "published" ? "success" : "warning"}>
                      {course.status === "published" ? "Published" : "Draft"}
                    </IBadge>
                  </div>
                  {course.description && <p className="mt-1 line-clamp-1 text-sm text-slate-500">{course.description}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {course.status === "draft" && (
                    <IButton variant="secondary" loading={busyId === course.id} onClick={() => publish(course)}>
                      <Eye size={16} /> Publish
                    </IButton>
                  )}
                  <Link to={`/instructor/courses/${course.id}/edit`}>
                    <IButton variant="secondary" aria-label={`Edit ${course.title}`}>
                      <Pencil size={16} /> Edit
                    </IButton>
                  </Link>
                  <IButton
                    variant="danger"
                    disabled={busyId === course.id}
                    onClick={() => remove(course)}
                    aria-label={`Delete ${course.title}`}
                  >
                    <Trash2 size={16} />
                  </IButton>
                </div>
              </ICard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
