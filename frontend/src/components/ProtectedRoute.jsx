import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROLE_HOME, useAuth } from "../context/AuthContext";
import { Spinner } from "./ui";

/** FR-A1: unauthenticated -> /login; wrong role -> that role's home. */
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  return <Outlet />;
}
