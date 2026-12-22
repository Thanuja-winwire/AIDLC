import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { FormEvent, useState } from 'react';
import { errorMessage, fieldErrors } from '../api/client';
import type { User } from '../api/types';
import { StaffInput, usersApi } from '../api/usersApi';

interface Props {
  /** Null creates a staff account. */
  user: User | null;
  onSaved: (user: User) => void;
  onClose: () => void;
}

/** Mount only while open, so each use starts from the user's saved values. */
export function UserDialog({ user, onSaved, onClose }: Props) {
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [role, setRole] = useState<StaffInput['role']>('INSTRUCTOR');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fields = fieldErrors(error);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = user
        ? await usersApi.update(user.id, { name, email })
        : await usersApi.create({ name, email, role, password });
      onSaved(response.user);
      onClose();
    } catch (reason) {
      setError(reason);
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <form onSubmit={save} noValidate>
        <DialogTitle>{user ? 'Edit user' : 'New staff account'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error !== null && <Alert severity="error">{errorMessage(error)}</Alert>}
            <TextField
              label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={Boolean(fields.name)}
              helperText={fields.name}
              required
              autoFocus
            />
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={Boolean(fields.email)}
              helperText={fields.email}
              required
            />
            {!user && (
              <>
                <TextField
                  select
                  label="Role"
                  value={role}
                  onChange={(event) => setRole(event.target.value as StaffInput['role'])}
                  error={Boolean(fields.role)}
                  helperText={fields.role}
                >
                  <MenuItem value="INSTRUCTOR">Instructor</MenuItem>
                  <MenuItem value="ADMIN">Administrator</MenuItem>
                </TextField>
                <TextField
                  label="Initial password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  error={Boolean(fields.password)}
                  helperText={fields.password ?? 'At least 8 characters'}
                  required
                />
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy} data-testid="save-user">
            {busy ? 'Saving…' : user ? 'Save changes' : 'Create account'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
