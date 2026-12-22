import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEvent, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { errorMessage, fieldErrors } from '../api/client';
import { useAuth } from './AuthContext';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fields = fieldErrors(error);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(name, email, password);
    } catch (reason) {
      setError(reason);
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Register as a learner. It takes a minute.">
      <Stack component="form" noValidate spacing={2.5} onSubmit={submit}>
        {error !== null && (
          <Alert severity="error" data-testid="register-error">
            {errorMessage(error)}
          </Alert>
        )}
        <TextField
          label="Full name"
          autoComplete="name"
          autoFocus
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={Boolean(fields.name)}
          helperText={fields.name ?? 'Shown on your certificates'}
          slotProps={{ htmlInput: { 'data-testid': 'register-name' } }}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={Boolean(fields.email)}
          helperText={fields.email}
          slotProps={{ htmlInput: { 'data-testid': 'register-email' } }}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={Boolean(fields.password)}
          helperText={fields.password ?? 'At least 8 characters'}
          slotProps={{ htmlInput: { 'data-testid': 'register-password' } }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={busy}
          startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}
          data-testid="register-submit"
        >
          Create account
        </Button>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Already registered?{' '}
          <Link component={RouterLink} to="/login" state={location.state}>
            Sign in
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
