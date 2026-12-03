import React, { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert, Button, Card, ErrorBanner, Field, Spinner } from "../../components/ui.jsx";

export default function Profile() {
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoadError("");
    api("/customers/me")
      .then(setForm)
      .catch((e) => setLoadError(e.message));
  };
  useEffect(load, []);

  if (loadError) return <ErrorBanner message={loadError} onRetry={load} />;
  if (!form) return <Spinner label="Loading profile…" />;

  const set = (key) => (e) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      const updated = await api("/customers/me", {
        method: "PATCH",
        body: { name: form.name, phone: form.phone || "", address: form.address || "" },
      });
      setForm(updated);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title="My profile">
      <form onSubmit={onSubmit} noValidate>
        <Alert>{error}</Alert>
        {saved && <Alert kind="success">Profile updated</Alert>}
        <Field label="Full name" id="name">
          <input id="name" value={form.name || ""} onChange={set("name")} required />
        </Field>
        <Field label="Email" id="email">
          <input id="email" value={form.email || ""} disabled readOnly />
        </Field>
        <Field label="Phone" id="phone">
          <input id="phone" type="tel" value={form.phone || ""} onChange={set("phone")} />
        </Field>
        <Field label="Address" id="address">
          <input id="address" value={form.address || ""} onChange={set("address")} />
        </Field>
        <Button type="submit" loading={busy}>
          Save changes
        </Button>
      </form>
    </Card>
  );
}
