import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { homePathFor, useAuth } from "../AuthContext.jsx";
import { Alert, Button, Field } from "../components/ui.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homePathFor(user.role)} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(email.trim(), password);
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
        <h1>Sign in</h1>
        <p className="muted">Welcome back. Enter your details to continue.</p>
        <Alert>{error}</Alert>
        <Field label="Email" id="email">
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field label="Password" id="password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <Button type="submit" loading={busy}>
          Sign in
        </Button>
      </form>
    </div>
  );
}
