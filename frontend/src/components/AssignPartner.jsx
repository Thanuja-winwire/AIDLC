import { useState } from "react";
import { api } from "../api.js";
import { Alert, Button } from "./ui.jsx";

/**
 * Assignment panel for one pickup/delivery task.
 * Props: task {id, type, status, partner_id}, partners [{id, name}], onAssigned(updatedTask)
 */
export default function AssignPartner({ task, partners, onAssigned }) {
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const current = partners.find((p) => p.id === task.partner_id);

  if (partners.length === 0) {
    return <Alert kind="error">No active delivery partners are available to assign.</Alert>;
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setDone("");
    setBusy(true);
    try {
      const updated = await api.post(`/api/tasks/${task.id}/assign`, {
        partner_id: Number(selected),
      });
      const name = partners.find((p) => p.id === updated.partner_id)?.name;
      setDone(`Assigned to ${name}`);
      setSelected("");
      onAssigned && onAssigned(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="assign" onSubmit={submit} aria-label={`Assign partner for task ${task.id}`}>
      <span className="muted">Current: {current ? current.name : "Unassigned"}</span>
      <select
        aria-label={`Partner for task ${task.id}`}
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
      >
        <option value="">Select partner…</option>
        {partners.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <Button type="submit" disabled={!selected || busy}>
        {busy ? "Assigning…" : task.partner_id ? "Reassign" : "Assign"}
      </Button>
      {error && <Alert kind="error">{error}</Alert>}
      {done && <Alert kind="success">{done}</Alert>}
    </form>
  );
}
