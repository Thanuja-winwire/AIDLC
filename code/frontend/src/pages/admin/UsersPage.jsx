import { useState } from "react";
import { UserPlus } from "lucide-react";
import { api } from "../../api.js";
import { Alert, Badge, Field, PageHeader, Spinner, Table, useLoad } from "../../components/ui.jsx";

export default function UsersPage() {
  const [users, { loading, error, reload }] = useLoad(() => api("/users"));
  const [form, setForm] = useState({ full_name: "", email: "", password: "", role: "ATTENDANT" });
  const [msg, setMsg] = useState({ kind: "error", text: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    try {
      await api("/users", { method: "POST", body: form });
      setForm({ full_name: "", email: "", password: "", role: "ATTENDANT" });
      setMsg({ kind: "success", text: "User created." });
      reload();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };
  const toggle = async (u) => {
    try {
      await api(`/users/${u.id}`, { method: "PATCH", body: { is_active: !u.is_active } });
      reload();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };

  return (
    <>
      <PageHeader title="Users" subtitle="Create attendant and admin accounts, or deactivate access." />
      <Alert kind={msg.kind} onClose={() => setMsg({ ...msg, text: "" })}>{msg.text}</Alert>
      <Alert>{error}</Alert>
      <form onSubmit={create} className="card mb-6 grid gap-4 p-5 sm:grid-cols-5">
        <Field label="Full name"><input className="input" required value={form.full_name} onChange={set("full_name")} /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set("email")} /></Field>
        <Field label="Password"><input className="input" type="password" required minLength={8} value={form.password} onChange={set("password")} /></Field>
        <Field label="Role">
          <select className="input" value={form.role} onChange={set("role")}>
            <option>ATTENDANT</option><option>ADMIN</option><option>CUSTOMER</option>
          </select>
        </Field>
        <div className="flex items-end"><button type="submit" className="btn-primary w-full"><UserPlus className="h-4 w-4" /> Create</button></div>
      </form>
      {loading && !users ? <Spinner /> : (
        <Table
          rows={users || []}
          empty={{ title: "No users" }}
          columns={[
            { key: "full_name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "role", label: "Role", render: (u) => <Badge tone="blue">{u.role}</Badge> },
            { key: "is_active", label: "Status", render: (u) => <Badge tone={u.is_active ? "green" : "slate"}>{u.is_active ? "Active" : "Inactive"}</Badge> },
            { key: "act", label: "", render: (u) => <button type="button" className="btn-secondary !py-1" onClick={() => toggle(u)}>{u.is_active ? "Deactivate" : "Activate"}</button> },
          ]}
        />
      )}
    </>
  );
}
