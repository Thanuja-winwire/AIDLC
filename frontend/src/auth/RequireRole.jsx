import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export const HOME_BY_ROLE = {
  learner: "/learner",
  instructor: "/instructor",
  admin: "/admin",
};

/**
 * Renders children only when the signed-in user has one of `roles`.
 * Not signed in -> /login. Wrong role -> that user's own home area.
 */
export default function RequireRole({ roles, children }) {
  const { role } = useAuth();
  const location = useLocation();

  if (!role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!roles.includes(role)) {
    return <Navigate to={HOME_BY_ROLE[role]} replace />;
  }
  return children;
}
