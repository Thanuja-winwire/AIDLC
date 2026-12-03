import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import { EmptyState } from "./components/ui.jsx";
import Feedback from "./pages/Feedback.jsx";

function RoleGuard({ roles, children }) {
  const { user } = useAuth();
  if (!user) {
    return (
      <Layout>
        <EmptyState icon="🔒" title="Please sign in" message="Sign in to continue." />
      </Layout>
    );
  }
  if (!roles.includes(user.role)) {
    return (
      <Layout>
        <EmptyState icon="🚫" title="Not allowed" message="You do not have access to this page." />
      </Layout>
    );
  }
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/feedback"
        element={
          <RoleGuard roles={["staff", "admin"]}>
            <Feedback />
          </RoleGuard>
        }
      />
      <Route path="*" element={<Navigate to="/feedback" replace />} />
    </Routes>
  );
}
