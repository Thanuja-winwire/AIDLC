import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { homePathFor, useAuth } from "./AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import { Spinner } from "./components/ui.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Feedback from "./pages/Feedback.jsx";
import Users from "./pages/admin/Users.jsx";
import Profile from "./pages/customer/Profile.jsx";
import Orders from "./pages/staff/Orders.jsx";

export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner label="Loading…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={homePathFor(user.role)} replace />;
  return <Layout>{children}</Layout>;
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner label="Loading…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin") return <Navigate to="/admin/users" replace />;
  return (
    <Layout>
      <div className="empty">
        <h2>Welcome, {user.name}</h2>
        <p>Your workspace will appear here as more features are added.</p>
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/profile"
        element={
          <RequireRole roles={["customer"]}>
            <Profile />
          </RequireRole>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RequireRole roles={["admin"]}>
            <Users />
          </RequireRole>
        }
      />
      <Route
        path="/feedback"
        element={
          <RequireRole roles={["staff", "admin"]}>
            <Feedback />
          </RequireRole>
        }
      />
      <Route
        path="/orders"
        element={
          <RequireRole roles={["admin", "staff"]}>
            <Orders />
          </RequireRole>
        }
      />
      <Route path="/" element={<Home />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
