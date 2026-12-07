import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { instructorCoursesApi as coursesApi } from "../../api/instructorCoursesApi.js";
import { IAlert, IButton, ICard, IField, ISpinner, inputClass } from "./instructorUi.jsx";

const EMPTY = { title: "", description: "", status: "draft" };

export default function CourseEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [titleError, setTitleError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    coursesApi
      .get(id)
      .then((c) => {
        if (!cancelled) setForm({ title: c.title, description: c.description || "", status: c.status });
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) {
      setTitleError("Title is required.");
      return;
    }
    setTitleError("");
    setSaving(true);
    try {
      const payload = { title: form.title.trim(), description: form.description, status: form.status };
      if (isEdit) await coursesApi.update(id, payload);
      else await coursesApi.create(payload);
      navigate("/instructor/courses");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading) return <ISpinner label="Loading course" />;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/instructor/courses" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft size={16} /> Back to my courses
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{isEdit ? "Edit course" : "New course"}</h1>

      <ICard className="mt-6 p-6">
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          {error && <IAlert>{error}</IAlert>}

          <IField label="Title" htmlFor="title">
            <input
              id="title"
              className={inputClass}
              value={form.title}
              onChange={set("title")}
              maxLength={200}
              placeholder="e.g. Introduction to Python"
              aria-invalid={Boolean(titleError)}
            />
            {titleError && <p className="mt-1 text-xs text-red-600">{titleError}</p>}
          </IField>

          <IField label="Description" htmlFor="description">
            <textarea
              id="description"
              className={inputClass}
              rows={5}
              maxLength={5000}
              value={form.description}
              onChange={set("description")}
              placeholder="What will students learn?"
            />
          </IField>

          <IField label="Status" htmlFor="status" hint="Only published courses appear in the catalog.">
            <select id="status" className={inputClass} value={form.status} onChange={set("status")}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </IField>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/instructor/courses">
              <IButton type="button" variant="secondary">
                Cancel
              </IButton>
            </Link>
            <IButton type="submit" loading={saving}>
              {isEdit ? "Save changes" : "Create course"}
            </IButton>
          </div>
        </form>
      </ICard>
    </div>
  );
}
