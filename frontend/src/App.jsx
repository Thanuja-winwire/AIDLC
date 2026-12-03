import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import { Card, Spinner } from "./components/ui.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import TransactionsPage from "./pages/TransactionsPage.jsx";

function LoginPlaceholder() {
  // Replaced by US-1's login page when it merges.
  return (
    <Card className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-lg font-semibold text-slate-900">Sign in</h1>
      <p className="mt-1 text-slate-500">The sign-in page is coming soon.</p>
    </Card>
  );
}

function RequireAuth({ children }) {
  const { status } = useAuth();
  if (status === "loading") return <Spinner label="Loading" />;
  if (status === "anonymous") return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPlaceholder />} />
        <Route
          path="/transactions"
          element={
            <RequireAuth>
              <TransactionsPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/transactions" replace />} />
      </Routes>
    </Layout>
  );
}
