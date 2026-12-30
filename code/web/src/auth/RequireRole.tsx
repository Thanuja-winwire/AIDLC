import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import type { Role } from '../api/types';
import { Loading } from '../ui/States';
import { useAuth } from './AuthContext';

export function homeFor(role: Role): string {
  if (role === 'admin') return '/admin/employees';
  if (role === 'manager') return '/team';
  return '/progress';
}

/** Route guard for usability only; the API enforces access on every request. */
export function RequireRole({ roles, children }: { roles?: Role[]; children?: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <Loading label="Restoring your session" />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <>{children ?? <Outlet />}</>;
}
