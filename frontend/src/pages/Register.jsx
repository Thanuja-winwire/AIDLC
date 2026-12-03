import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { homePathFor, useAuth } from "../AuthContext.jsx";
import { Alert, Button, Field } from "../components/ui.jsx";

export default function Register() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homePathFor(user.role)} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setBusy(true);
    try {
      await api("/auth/register", { method: "POST", body: { ...form, email: form.email.trim() } });
      const u = await login(form.email.trim(), form.password);
      navigate(homePathFor(u.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <div className="brand-mark brand-mark-lg" aria-hidden="true">🧺</div>
        <h1>Create your account</h1>
        <p className="muted">Book pickups and track your laundry in one place.</p>
        <Alert>{error}</Alert>
        <Field label="Full name" id="name">
          <input id="name" value={form.name} onChange={set("name")} required />
        </Field>
        <Field label="Email" id="email">
          <input id="email" type="email" autoComplete="username" value={form.email} onChange={set("email")} required />
        </Field>
        <Field label="Phone" id="phone">
          <input id="phone" type="tel" value={form.phone} onChange={set("phone")} />
        </Field>
        <Field label="Address" id="address">
          <input id="address" value={form.address} onChange={set("address")} />
        </Field>
        <Field label="Password" id="password">
          <input id="password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} required />
        </Field>
        <Button type="submit" loading={busy}>
          Create account
        </Button>
        <p className="muted">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
