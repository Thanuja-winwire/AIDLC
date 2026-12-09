import { Navigate, Route, Routes } from "react-router-dom";
import RequireRole from "./auth/RequireRole.jsx";
import { useAuth } from "./auth/AuthContext.jsx";
import Card from "./components/Card.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import AssessmentEditor from "./pages/instructor/AssessmentEditor.jsx";

// Signed-in landing page; later stories replace this with role dashboards.
function Home() {
  const { user } = useAuth();
  return (
    <Layout>
      <Card className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight" data-testid="welcome">
          Welcome, {user.full_name}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          You are signed in as <span className="font-medium capitalize text-slate-700">{user.role}</span>.
        </p>
      </Card>
    </Layout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <RequireRole>
            <Home />
          </RequireRole>
        }
      />
      <Route
        path="/instructor/courses/:id/assessment"
        element={
          <RequireRole roles={["instructor"]}>
            <AssessmentEditor />
          </RequireRole>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
