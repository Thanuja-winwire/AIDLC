import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEvent, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { errorMessage, fieldErrors } from '../api/client';
import { useAuth } from './AuthContext';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fields = fieldErrors(error);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // On success the route guard moves on, and this page is removed.
      await login(email, password);
    } catch (reason) {
      setError(reason);
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue learning.">
      <Stack component="form" noValidate spacing={2.5} onSubmit={submit}>
        {error !== null && (
          <Alert severity="error" data-testid="login-error">
            {errorMessage(error)}
          </Alert>
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={Boolean(fields.email)}
          helperText={fields.email}
          slotProps={{ htmlInput: { 'data-testid': 'login-email' } }}
        />
        <TextField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={Boolean(fields.password)}
          helperText={fields.password}
          slotProps={{
            htmlInput: { 'data-testid': 'login-password' },
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? 'Hide characters' : 'Show characters'}
                    onClick={() => setShowPassword((value) => !value)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={busy}
          startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}
          data-testid="login-submit"
        >
          Sign in
        </Button>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          New to Meridian?{' '}
          <Link component={RouterLink} to="/register" state={location.state}>
            Create a learner account
          </Link>
        </Typography>
        <Divider />
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Checking someone's certificate?{' '}
          <Link component={RouterLink} to="/verify" data-testid="verify-link">
            Verify a certificate
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
