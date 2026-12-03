import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import { Alert, EmptyState } from "./components/ui.jsx";
import Slots from "./pages/admin/Slots.jsx";

function AdminOnly({ children }) {
  const { user } = useAuth();
  if (!user) {
    return (
      <EmptyState icon="🔒" title="Sign in required">
        Sign in with an administrator account to manage time slots.
      </EmptyState>
    );
  }
  if (user.role !== "admin") {
    return <Alert tone="error">Only administrators can manage time slots.</Alert>;
  }
  return children;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/admin/slots" replace />} />
        <Route
          path="/admin/slots"
          element={
            <AdminOnly>
              <Slots />
            </AdminOnly>
          }
        />
        <Route path="*" element={<Navigate to="/admin/slots" replace />} />
      </Routes>
    </Layout>
  );
}
