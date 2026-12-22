import Box from '@mui/material/Box';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '../api/types';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAuth } from './AuthContext';

export const HOME_PATHS: Record<Role, string> = {
  LEARNER: '/catalog',
  INSTRUCTOR: '/teach',
  ADMIN: '/admin/users',
};

function SessionGate({ children }: { children: JSX.Element }) {
  const { loading, error, retry } = useAuth();
  if (loading || error) {
    return (
      <Box sx={{ maxWidth: 640, mx: 'auto', p: 3, pt: 8 }}>
        {loading ? <LoadingState /> : <ErrorState error={error} onRetry={retry} />}
      </Box>
    );
  }
  return children;
}

/** Signed-in users only. Others go to sign-in and come back afterwards. */
export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();
  return (
    <SessionGate>
      {user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />}
    </SessionGate>
  );
}

/** Sign-in and registration. A signed-in user is sent on to where they were going. */
export function GuestOnly() {
  const { user } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from;
  return (
    <SessionGate>
      {user ? <Navigate to={from ?? HOME_PATHS[user.role]} replace /> : <Outlet />}
    </SessionGate>
  );
}

/** Hides screens from other roles. The API enforces the same rule on the data. */
export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return roles.includes(user.role) ? <Outlet /> : <Navigate to={HOME_PATHS[user.role]} replace />;
}

export function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? HOME_PATHS[user.role] : '/login'} replace />;
}
