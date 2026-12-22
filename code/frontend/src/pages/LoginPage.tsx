import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TextField } from '../components/ui/Field';
import { useSave } from '../hooks/useDecision';

export function LoginPage() {
  const { user, signIn, sessionExpired } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const save = useSave();

  const from = (location.state as { from?: string } | null)?.from ?? '/';
  if (user) return <Navigate to={from} replace />;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void save.run(() => signIn(email, password));
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">Pick up where your decisions left off.</p>
      <Card className="p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {sessionExpired && <Alert tone="warning">Your session ended. Please sign in again.</Alert>}
          {save.error && <Alert tone="error">{save.error}</Alert>}
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            error={save.fields.email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            error={save.fields.password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button type="submit" loading={save.saving} className="w-full">
            Sign in
          </Button>
        </form>
      </Card>
      <p className="mt-4 text-center text-sm text-slate-500">
        New here?{' '}
        <Link to="/register" className="font-semibold text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}
