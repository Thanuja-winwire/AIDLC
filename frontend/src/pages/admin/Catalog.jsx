import { useCallback, useEffect, useState } from "react";
import { createService, listServices, updateService } from "../../api.js";
import { Badge, Button, EmptyState, ErrorBanner, Field, Spinner } from "../../components/ui.jsx";

const BLANK = { name: "", description: "", unit: "kg", price: "" };

export default function Catalog() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(null); // null = closed; {id?, ...fields} = open
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setServices(await listServices());
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setFormError("");
    setForm({ ...BLANK });
  };
  const openEdit = (s) => {
    setFormError("");
    setForm({ id: s.id, name: s.name, description: s.description, unit: s.unit, price: String(s.price) });
  };
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    const price = form.price.trim() === "" ? null : Number(form.price);
    if (price === null || Number.isNaN(price) || price <= 0) {
      setFormError("Price must be greater than 0");
      return;
    }
    const payload = { name: form.name.trim(), description: form.description, unit: form.unit, price };
    setSaving(true);
    try {
      if (form.id) await updateService(form.id, payload);
      else await createService(payload);
      setForm(null);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (s) => {
    setLoadError("");
    try {
      await updateService(s.id, { active: !s.active });
      await load();
    } catch (err) {
      setLoadError(err.message);
    }
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Service catalog</h1>
          <p className="muted">Manage the services and prices offered to customers. Price changes never affect existing orders.</p>
        </div>
        <Button onClick={openNew}>+ Add service</Button>
      </div>

      <ErrorBanner message={loadError} onRetry={load} />

      {form && (
        <form className="card form" onSubmit={save} aria-label={form.id ? "Edit service" : "Add service"}>
          <h2>{form.id ? "Edit service" : "New service"}</h2>
          <div className="grid">
            <Field label="Name" htmlFor="svc-name">
              <input id="svc-name" required value={form.name} onChange={set("name")} placeholder="e.g. Wash" />
            </Field>
            <Field label="Unit" htmlFor="svc-unit">
              <select id="svc-unit" value={form.unit} onChange={set("unit")}>
                <option value="kg">per kg</option>
                <option value="item">per item</option>
              </select>
            </Field>
            <Field label="Price" htmlFor="svc-price" hint="Must be greater than 0">
              <input id="svc-price" inputMode="decimal" value={form.price} onChange={set("price")} placeholder="0.00" />
            </Field>
          </div>
          <Field label="Description" htmlFor="svc-desc">
            <input id="svc-desc" value={form.description} onChange={set("description")} />
          </Field>
          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}
          <div className="actions">
            <Button variant="outline" onClick={() => setForm(null)} disabled={saving}>
              Cancel
            </Button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      )}

      <div className="card table-card">
        {loading ? (
          <Spinner label="Loading services" />
        ) : services.length === 0 && !loadError ? (
          <EmptyState
            title="No services yet"
            message="Add your first service to start building the catalog."
            action={<Button onClick={openNew}>+ Add service</Button>}
          />
        ) : (
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Unit</th>
                <th className="num">Price</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.name}</strong>
                    {s.description && <div className="muted small">{s.description}</div>}
                  </td>
                  <td>{s.unit}</td>
                  <td className="num">{Number(s.price).toFixed(2)}</td>
                  <td>
                    <Badge tone={s.active ? "success" : "neutral"}>{s.active ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="row-actions">
                    <Button variant="outline" onClick={() => openEdit(s)} aria-label={`Edit ${s.name}`}>
                      Edit
                    </Button>
                    <Button variant="ghost" onClick={() => toggleActive(s)} aria-label={`${s.active ? "Deactivate" : "Activate"} ${s.name}`}>
                      {s.active ? "Deactivate" : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
