import { useCallback, useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert, Badge, Button, Card, EmptyState, Field, Spinner } from "../../components/ui.jsx";

const EMPTY = { label: "", start_time: "", end_time: "" };

export default function Slots() {
  const [slots, setSlots] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setSlots(await api.get("/slots"));
    } catch (e) {
      setLoadError(e.message);
      setSlots([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onAdd(e) {
    e.preventDefault();
    setFormError("");
    if (!form.label.trim() || !form.start_time || !form.end_time) {
      setFormError("Label, start time and end time are required.");
      return;
    }
    if (form.end_time <= form.start_time) {
      setFormError("End time must be after start time.");
      return;
    }
    setSaving(true);
    try {
      const created = await api.post("/slots", form);
      setSlots((s) => [...(s || []), created]);
      setForm(EMPTY);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(slot) {
    setBusyId(slot.id);
    setLoadError("");
    try {
      const updated = await api.patch(`/slots/${slot.id}`, { is_active: !slot.is_active });
      setSlots((s) => s.map((x) => (x.id === updated.id ? updated : x)));
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="stack">
      <div>
        <h1>Time slots</h1>
        <p className="muted">
          Only active slots are offered to customers. Deactivating a slot keeps existing orders on it.
        </p>
      </div>

      <Card>
        <h2>Add a slot</h2>
        <form onSubmit={onAdd} noValidate>
          <Field label="Label" id="slot-label">
            <input id="slot-label" value={form.label} onChange={onChange("label")} placeholder="Morning pickup" />
          </Field>
          <Field label="Start time" id="slot-start">
            <input id="slot-start" type="time" value={form.start_time} onChange={onChange("start_time")} />
          </Field>
          <Field label="End time" id="slot-end">
            <input id="slot-end" type="time" value={form.end_time} onChange={onChange("end_time")} />
          </Field>
          {formError && <Alert tone="error">{formError}</Alert>}
          <Button type="submit" disabled={saving}>
            {saving ? "Adding…" : "Add slot"}
          </Button>
        </form>
      </Card>

      {loadError && <Alert tone="error">{loadError}</Alert>}

      <Card>
        <h2>All slots</h2>
        {slots === null ? (
          <Spinner label="Loading slots…" />
        ) : slots.length === 0 ? (
          <EmptyState icon="🕒" title="No time slots yet">
            Add your first slot above so customers can book pickups and deliveries.
          </EmptyState>
        ) : (
          <ul className="list">
            {slots.map((s) => (
              <li key={s.id} className="list-row" data-testid={`slot-${s.id}`}>
                <div>
                  <strong>{s.label}</strong>
                  <div className="muted">
                    {s.start_time}–{s.end_time}
                  </div>
                </div>
                <div className="nav">
                  <Badge tone={s.is_active ? "success" : "neutral"}>{s.is_active ? "Active" : "Inactive"}</Badge>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={busyId === s.id}
                    onClick={() => toggle(s)}
                    aria-label={`${s.is_active ? "Deactivate" : "Activate"} ${s.label}`}
                  >
                    {s.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
