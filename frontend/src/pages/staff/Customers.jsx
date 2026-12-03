import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert, Badge, Button, Card, Field, Spinner } from "../../components/ui.jsx";

const EMPTY_FORM = { name: "", email: "", phone: "", address: "" };

export default function Customers() {
  const [query, setQuery] = useState("");
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async (q) => {
    setLoading(true);
    setLoadError("");
    try {
      const term = q.trim();
      const path = term ? `/customers?q=${encodeURIComponent(term)}` : "/customers";
      setCustomers(await api(path));
    } catch (e) {
      setLoadError(e.message || "Could not load customers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load("");
  }, [load]);

  const onSearch = (e) => {
    e.preventDefault();
    load(query);
  };

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const startEdit = (c) => {
    setEditingId(c.id);
    setForm({
      name: c.name || "",
      email: c.email || "",
      phone: c.phone || "",
      address: c.address || "",
    });
    setFormError("");
    setNotice("");
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (!form.name.trim()) {
      setFormError("Name is required");
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
      };
      if (editingId) {
        await api(`/customers/${editingId}`, { method: "PATCH", body });
        setNotice("Customer updated");
      } else {
        await api("/customers", { method: "POST", body });
        setNotice("Customer registered");
      }
      reset();
      await load(query);
    } catch (err) {
      setFormError(err.message || "Could not save customer");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page" data-testid="customers-page">
      <h1>Customers</h1>

      <Card title={editingId ? "Edit customer" : "Register customer"}>
        <form onSubmit={onSubmit} data-testid="customer-form" noValidate>
          <Alert kind="error">{formError}</Alert>
          <Alert kind="success">{notice}</Alert>
          <Field label="Name" id="cust-name">
            <input id="cust-name" value={form.name} onChange={setField("name")} />
          </Field>
          <Field label="Email" id="cust-email">
            <input id="cust-email" type="email" value={form.email} onChange={setField("email")} />
          </Field>
          <Field label="Phone" id="cust-phone">
            <input id="cust-phone" value={form.phone} onChange={setField("phone")} />
          </Field>
          <Field label="Address" id="cust-address">
            <input id="cust-address" value={form.address} onChange={setField("address")} />
          </Field>
          <div className="actions">
            <Button type="submit" loading={saving}>
              {editingId ? "Save changes" : "Register customer"}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={reset}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card title="All customers">
        <form onSubmit={onSearch} className="search-row" role="search">
          <input
            aria-label="Search customers"
            data-testid="customer-search"
            placeholder="Search by name, phone or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        {loading ? (
          <Spinner label="Loading customers…" />
        ) : loadError ? (
          <Alert kind="error">{loadError}</Alert>
        ) : customers.length === 0 ? (
          <div className="empty" data-testid="customers-empty">
            <h3>No customers found</h3>
            <p>{query.trim() ? "Try a different search." : "Register your first customer above."}</p>
          </div>
        ) : (
          <table className="table" data-testid="customers-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} data-testid="customer-row">
                  <td>{c.name}</td>
                  <td>{c.email || <Badge>No email</Badge>}</td>
                  <td>{c.phone || "—"}</td>
                  <td>
                    <Button type="button" variant="secondary" onClick={() => startEdit(c)}>
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
