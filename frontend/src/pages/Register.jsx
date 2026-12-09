import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import ErrorState from "../components/ErrorState.jsx";
import Input from "../components/Input.jsx";

const ROLES = [
  { value: "learner", label: "Learner" },
  { value: "instructor", label: "Instructor" },
  { value: "admin", label: "Admin" },
];

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "", role: "learner" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = "Enter a valid email address.";
    if (form.password.length < 8) errs.password = "Use at least 8 characters.";
    return errs;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      await register({ ...form, full_name: form.full_name.trim(), email: form.email.trim() });
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
            M
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Join Meridian Learning Portal</p>
        </div>
        <Card>
          <form onSubmit={onSubmit} className="space-y-5" noValidate data-testid="register-form">
            <ErrorState message={error} data-testid="register-error" />
            <Input
              label="Full name"
              autoComplete="name"
              value={form.full_name}
              onChange={set("full_name")}
              error={fieldErrors.full_name}
              data-testid="register-name"
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={set("email")}
              error={fieldErrors.email}
              data-testid="register-email"
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              hint="At least 8 characters."
              value={form.password}
              onChange={set("password")}
              error={fieldErrors.password}
              data-testid="register-password"
            />
            <Input
              label="Role"
              options={ROLES}
              value={form.role}
              onChange={set("role")}
              data-testid="register-role"
            />
            <Button type="submit" loading={submitting} className="w-full" data-testid="register-submit">
              {submitting ? "Creating account…" : "Create account"}
            </Button>
          </form>
        </Card>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700" data-testid="to-login">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
