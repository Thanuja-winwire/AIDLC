import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button, ErrorBanner, Field } from '../components/ui.jsx';
import { AuthLayout } from './LoginPage.jsx';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errs, setErrs] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address';
    if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
    setErrs(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError(null);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setErrs(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? null : err);
    } finally {
      setBusy(false);
    }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register products and track warranty and repairs"
      footer={<>Already registered? <Link className="font-medium text-brand-700 hover:underline" to="/login">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorBanner error={error} />
        <Field label="Full name" error={errs.name}>
          <input className={`input ${errs.name ? 'input-error' : ''}`} value={form.name} onChange={set('name')} />
        </Field>
        <Field label="Email" error={errs.email}>
          <input type="email" className={`input ${errs.email ? 'input-error' : ''}`} value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Password" error={errs.password} hint="At least 8 characters">
          <input type="password" className={`input ${errs.password ? 'input-error' : ''}`} value={form.password} onChange={set('password')} />
        </Field>
        <Button type="submit" className="w-full" loading={busy}>Create account</Button>
      </form>
    </AuthLayout>
  );
}
