import EditIcon from '@mui/icons-material/Edit';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useState } from 'react';
import type { Role, User } from '../api/types';
import { usersApi } from '../api/usersApi';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { UserDialog } from './UserDialog';

const ROLE_LABELS: Record<Role, string> = {
  LEARNER: 'Learner',
  INSTRUCTOR: 'Instructor',
  ADMIN: 'Administrator',
};

export function UsersPage() {
  const { user: me, updateUser } = useAuth();
  const { data, error, loading, reload } = useAsync(() => usersApi.list());
  // `undefined` means closed, `null` means creating a new account.
  const [userInDialog, setUserInDialog] = useState<User | null | undefined>(undefined);
  const [deactivating, setDeactivating] = useState<User | null>(null);

  function saved(user: User) {
    if (user.id === me?.id) updateUser(user);
    reload();
  }

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage accounts and access."
        actions={
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setUserInDialog(null)}
            data-testid="new-user"
          >
            New staff account
          </Button>
        }
      />
      {loading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.users.map((user) => (
                  <TableRow key={user.id} hover data-testid="user-row">
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{ROLE_LABELS[user.role]}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={user.active ? 'success' : 'default'}
                        label={user.active ? 'Active' : 'Deactivated'}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <IconButton
                        aria-label={`Edit ${user.name}`}
                        onClick={() => setUserInDialog(user)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        aria-label={`Deactivate ${user.name}`}
                        color="error"
                        disabled={!user.active || user.id === me?.id}
                        onClick={() => setDeactivating(user)}
                      >
                        <PersonOffIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}
      {userInDialog !== undefined && (
        <UserDialog
          user={userInDialog}
          onSaved={saved}
          onClose={() => setUserInDialog(undefined)}
        />
      )}
      <ConfirmDialog
        open={deactivating !== null}
        title="Deactivate user?"
        message={`${deactivating?.name ?? 'This user'} will be signed out and unable to sign in. This cannot be undone here. Their records are kept.`}
        confirmLabel="Deactivate"
        destructive
        onConfirm={async () => {
          if (!deactivating) return;
          await usersApi.deactivate(deactivating.id);
          reload();
        }}
        onClose={() => setDeactivating(null)}
      />
    </>
  );
}
