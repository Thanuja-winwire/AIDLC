import React, { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert, Button, Card, Field, Spinner } from "../../components/ui.jsx";

const EMPTY_FORM = { name: "", email: "", phone: "", address: "" };

function CustomerRow({ customer, onEdit }) {
  const email = customer.email || "No email";
  const phone = customer.phone || "-";
  const edit = () => onEdit(customer);
  return React.createElement(
    "tr",
    { "data-testid": "customer-row" },
    React.createElement("td", null, customer.name),
    React.createElement("td", null, email),
    React.createElement("td", null, phone),
    React.createElement(
      "td",
      null,
      React.createElement(Button, { type: "button", variant: "secondary", onClick: edit }, "Edit")
    )
  );
}

function fetchCustomers(q) {
  const term = q.trim();
  const path = term ? "/customers?q=" + encodeURIComponent(term) : "/customers";
  return api(path);
}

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

  function load(q) {
    setLoading(true);
    setLoadError("");
    return fetchCustomers(q)
      .then((rows) => {
        setCustomers(rows);
      })
      .catch((e) => {
        setLoadError(e.message || "Could not load customers");
      })
      .then(() => {
        setLoading(false);
      });
  }

  useEffect(() => {
    load("");
  }, []);

  function onSearch(e) {
    e.preventDefault();
    load(query);
  }

  function setField(key) {
    return (e) => {
      const value = e.target.value;
      setForm((f) => ({ ...f, [key]: value }));
    };
  }

  function startEdit(c) {
    setEditingId(c.id);
    setForm({
      name: c.name || "",
      email: c.email || "",
      phone: c.phone || "",
      address: c.address || "",
    });
    setFormError("");
    setNotice("");
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (!form.name.trim()) {
      setFormError("Name is required");
      return;
    }
    setSaving(true);
    const body = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
    };
    const request = editingId
      ? api("/customers/" + editingId, { method: "PATCH", body })
      : api("/customers", { method: "POST", body });
    const message = editingId ? "Customer updated" : "Customer registered";
    request
      .then(() => {
        setNotice(message);
        reset();
        return load(query);
      })
      .catch((err) => {
        setFormError(err.message || "Could not save customer");
      })
      .then(() => {
        setSaving(false);
      });
  }

  const emptyHint = query.trim() ? "Try a different search." : "Register your first customer above.";
  const rows = customers.map((c) => <CustomerRow key={c.id} customer={c} onEdit={startEdit} />);

  let results = null;
  if (loading) {
    results = <Spinner label="Loading customers..." />;
  } else if (loadError) {
    results = <Alert kind="error">{loadError}</Alert>;
  } else if (customers.length === 0) {
    results = (
      <div className="empty" data-testid="customers-empty">
        <h3>No customers found</h3>
        <p>{emptyHint}</p>
      </div>
    );
  } else {
    results = (
      <table className="table" data-testid="customers-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th aria-label="Actions"></th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    );
  }

  const cancel = editingId ? (
    <Button type="button" variant="secondary" onClick={reset}>
      Cancel
    </Button>
  ) : null;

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
            {cancel}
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
        {results}
      </Card>
    </div>
  );
}
