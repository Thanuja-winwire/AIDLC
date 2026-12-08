import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import Layout from "./components/Layout";
import HomeRedirect from "./components/HomeRedirect";
import DashboardPage from "./pages/DashboardPage";
import FeedbackPage from "./pages/FeedbackPage";

function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// Login/register, order, task and other admin pages are added by their own stories.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomeRedirect />} />
        <Route
          path="/admin/dashboard"
          element={
            <RequireRole roles={["admin"]}>
              <DashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/feedback"
          element={
            <RequireRole roles={["admin", "staff"]}>
              <FeedbackPage />
            </RequireRole>
          }
        />
      </Route>
    </Routes>
  );
}
