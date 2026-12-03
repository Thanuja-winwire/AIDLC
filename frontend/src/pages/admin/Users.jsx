import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../api.js";
import { useAuth } from "../../AuthContext.jsx";
import { Alert, Badge, Button, Card, Field, Spinner } from "../../components/ui.jsx";

const ROLE_LABELS = {
  admin: "Admin",
  staff: "Staff",
  delivery_partner: "Delivery Partner",
  customer: "Customer",
};

const EMPTY_FORM = { name: "", email: "", phone: "", password: "", role: "staff" };

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setUsers(await api("/users"));
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    setNotice("");
    setSaving(true);
    try {
      const created = await api("/users", { method: "POST", body: form });
      setUsers((list) => [...list, created]);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setNotice(`Account created for ${created.name}.`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    setNotice("");
    setLoadError("");
    setTogglingId(u.id);
    try {
      const updated = await api(`/users/${u.id}`, {
        method: "PATCH",
        body: { is_active: !u.is_active },
      });
      setUsers((list) => list.map((x) => (x.id === updated.id ? updated : x)));
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Users</h1>
          <p className="muted">Create accounts and control who can access the system.</p>
        </div>
        {!showForm && <Button onClick={() => setShowForm(true)}>+ Add user</Button>}
      </div>

      <Alert kind="success">{notice}</Alert>
      <Alert>{loadError}</Alert>

      {showForm && (
        <Card title="New user">
          <form className="form-grid" onSubmit={onCreate} noValidate>
            <Alert>{formError}</Alert>
            <Field label="Full name" id="name">
              <input id="name" value={form.name} onChange={setField("name")} required />
            </Field>
            <Field label="Email" id="new-email">
              <input id="new-email" type="email" value={form.email} onChange={setField("email")} required />
            </Field>
            <Field label="Phone" id="phone">
              <input id="phone" value={form.phone} onChange={setField("phone")} required />
            </Field>
            <Field label="Temporary password (min 8 characters)" id="new-password">
              <input id="new-password" type="password" value={form.password} onChange={setField("password")} required />
            </Field>
            <Field label="Role" id="role">
              <select id="role" value={form.role} onChange={setField("role")}>
                <option value="staff">Staff</option>
                <option value="delivery_partner">Delivery Partner</option>
              </select>
            </Field>
            <div className="form-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowForm(false);
                  setFormError("");
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Create user
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card title="All users">
        {loading ? (
          <Spinner label="Loading users…" />
        ) : users.length === 0 ? (
          <div className="empty">
            <h3>No users yet</h3>
            <p>Add a Staff or Delivery Partner account to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{ROLE_LABELS[u.role] ?? u.role}</td>
                    <td>
                      <Badge tone={u.is_active ? "success" : "danger"}>
                        {u.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="right">
                      <Button
                        variant={u.is_active ? "danger" : "secondary"}
                        loading={togglingId === u.id}
                        disabled={u.id === me?.id}
                        title={u.id === me?.id ? "You cannot deactivate your own account" : undefined}
                        onClick={() => toggleActive(u)}
                      >
                        {u.is_active ? "Deactivate" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
