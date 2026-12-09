import { Navigate, useLocation } from "react-router-dom";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "./AuthContext.jsx";

/** Guards a route: requires a signed-in user and, optionally, one of the given roles. */
export default function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center" data-testid="auth-loading">
        <Spinner />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
