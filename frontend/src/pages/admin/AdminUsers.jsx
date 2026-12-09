import { useEffect, useState } from "react";
import { createUser, listUsers, updateUser } from "../../api/admin.js";
import { Badge, Button, Card, EmptyState, ErrorState, Input, Spinner } from "../../components/ui/index.jsx";

const ROLES = ["learner", "instructor", "admin"];
const EMPTY = { email: "", full_name: "", role: "learner", password: "" };

export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState(null);

  const load = (q = query) => {
    setError(null);
    listUsers(q).then(setUsers).catch((e) => setError(e.message));
  };
  useEffect(() => load(""), []); // eslint-disable-line react-hooks/exhaustive-deps

  const change = async (id, patch) => {
    try {
      await updateUser(id, patch);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      await createUser(form);
      setForm(EMPTY);
      load();
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>

      <Card>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" aria-label="Create user">
          <Input id="new-name" label="Full name" required value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <Input id="new-email" label="Email" type="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input id="new-password" label="Temporary password" type="password" required minLength={8}
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <label htmlFor="new-role" className="block text-sm font-medium text-slate-700">
            Role
            <select id="new-role" value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>
          {formError && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{formError}</p>}
          <div className="sm:col-span-2">
            <Button type="submit">Create user</Button>
          </div>
        </form>
      </Card>

      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex items-end gap-2" role="search">
        <div className="flex-1">
          <Input id="user-search" label="Search users" placeholder="Name or email" value={query}
            onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Button type="submit" variant="secondary">Search</Button>
      </form>

      {error && <ErrorState message={error} onRetry={() => load()} />}
      {!error && !users && <Spinner label="Loading users" />}
      {users && users.length === 0 && (
        <EmptyState title="No users found" message="Try a different search or create a new user above." />
      )}
      {users && users.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">{u.full_name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <select aria-label={`Role for ${u.full_name}`} value={u.role}
                      onChange={(e) => change(u.id, { role: e.target.value })}
                      className="rounded-md border border-slate-300 px-2 py-1 text-sm">
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.is_active ? "green" : "red"}>{u.is_active ? "Active" : "Deactivated"}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="secondary" onClick={() => change(u.id, { is_active: !u.is_active })}>
                      {u.is_active ? "Deactivate" : "Reactivate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
