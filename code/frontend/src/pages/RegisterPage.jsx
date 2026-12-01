import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Alert, Field } from "../components/ui.jsx";
import { AuthShell } from "./LoginPage.jsx";

export default function RegisterPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/auth/register", { method: "POST", body: form });
      await login(form.email, form.password);
      nav("/customer/vehicles", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register to reserve slots and track your parking."
      footer={<>Already registered? <Link className="font-medium text-brand-500 hover:underline" to="/login">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <Alert>{error}</Alert>
        <Field label="Full name"><input className="input" required maxLength={120} value={form.full_name} onChange={set("full_name")} /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set("email")} /></Field>
        <Field label="Password">
          <input className="input" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} />
          <span className="mt-1 block text-xs text-slate-500">At least 8 characters, with a letter and a digit.</span>
        </Field>
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create account
        </button>
      </form>
    </AuthShell>
  );
}
