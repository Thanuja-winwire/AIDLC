import { useState } from "react";
import { api, money, fmtDate } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Alert, Badge, Field, PageHeader, Spinner, Table, useLoad } from "../components/ui.jsx";

const TYPES = ["OVERSTAY", "WRONG_SLOT", "NO_RESERVATION", "OTHER"];

export default function ViolationsPage() {
  const { user } = useAuth();
  const staff = user.role !== "CUSTOMER";
  const isAdmin = user.role === "ADMIN";
  const [rows, { loading, error, reload }] = useLoad(() => api("/violations"));
  const [form, setForm] = useState({ plate: "", violation_type: "OVERSTAY", fine_amount: "0.00", notes: "" });
  const [msg, setMsg] = useState({ kind: "error", text: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    try {
      await api("/violations", { method: "POST", body: form });
      setForm({ plate: "", violation_type: "OVERSTAY", fine_amount: "0.00", notes: "" });
      setMsg({ kind: "success", text: "Violation issued." });
      reload();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };
  const resolve = async (v, status) => {
    let notes = "";
    if (status === "WAIVED") {
      notes = window.prompt("Reason for waiving this violation:") || "";
      if (!notes.trim()) return;
    }
    try {
      await api(`/violations/${v.id}/status`, { method: "POST", body: { status, notes } });
      reload();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };

  const columns = [
    { key: "created_at", label: "Date", render: (v) => fmtDate(v.created_at) },
    { key: "plate", label: "Plate" },
    { key: "violation_type", label: "Type" },
    { key: "fine_amount", label: "Fine", render: (v) => money(v.fine_amount) },
    { key: "status", label: "Status", render: (v) => <Badge>{v.status}</Badge> },
    { key: "notes", label: "Notes" },
  ];
  if (staff) {
    columns.push({ key: "act", label: "", render: (v) => v.status === "OPEN" && (
      <div className="flex gap-2">
        <button type="button" className="btn-secondary !py-1" onClick={() => resolve(v, "PAID")}>Mark paid</button>
        {isAdmin && <button type="button" className="btn-secondary !py-1" onClick={() => resolve(v, "WAIVED")}>Waive</button>}
      </div>
    ) });
  }

  return (
    <>
      <PageHeader title="Violations" subtitle={staff ? "Issue and resolve parking violations." : "Violations recorded against your vehicles."} />
      <Alert kind={msg.kind} onClose={() => setMsg({ ...msg, text: "" })}>{msg.text}</Alert>
      <Alert>{error}</Alert>
      {staff && (
        <form onSubmit={create} className="card mb-6 grid gap-4 p-5 sm:grid-cols-5">
          <Field label="Plate"><input className="input uppercase" required value={form.plate} onChange={set("plate")} /></Field>
          <Field label="Type"><select className="input" value={form.violation_type} onChange={set("violation_type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Fine"><input className="input" type="number" min="0" step="0.01" required value={form.fine_amount} onChange={set("fine_amount")} /></Field>
          <Field label="Notes"><input className="input" maxLength={1000} value={form.notes} onChange={set("notes")} /></Field>
          <div className="flex items-end"><button type="submit" className="btn-primary w-full">Issue</button></div>
        </form>
      )}
      {loading && !rows ? <Spinner /> : <Table rows={rows || []} columns={columns} empty={{ title: "No violations", hint: staff ? "Issued violations will appear here." : "Your vehicles have no violations." }} />}
    </>
  );
}
