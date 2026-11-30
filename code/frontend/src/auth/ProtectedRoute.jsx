import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { ShieldAlert } from 'lucide-react';

export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto mt-24 max-w-md text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <ShieldAlert size={28} />
        </div>
        <h1>Access denied</h1>
        <p className="mt-2 text-slate-500">Your role does not have permission to view this page.</p>
      </div>
    );
  }
  return <Outlet />;
}
