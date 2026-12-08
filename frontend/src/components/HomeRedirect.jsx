import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export const HOME_BY_ROLE = {
  admin: "/admin/dashboard",
  staff: "/manage/orders",
  customer: "/orders",
  delivery_partner: "/tasks",
};

export default function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={HOME_BY_ROLE[user.role] || "/login"} replace />;
}
