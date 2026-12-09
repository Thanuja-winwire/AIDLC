import { useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";

import { api } from "./api/client.js";
import { useAuth } from "./auth/AuthContext.jsx";
import RequireRole, { HOME_BY_ROLE } from "./auth/RequireRole.jsx";
import Button from "./components/ui/Button.jsx";
import EmptyState from "./components/ui/EmptyState.jsx";
import AdminCourses from "./pages/admin/AdminCourses.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import Roster from "./pages/instructor/Roster.jsx";
import Certificates from "./pages/learner/Certificates.jsx";
import Quiz from "./pages/learner/Quiz.jsx";

const NAV = {
  learner: [
    { to: "/learner", label: "My learning" },
    { to: "/learner/certificates", label: "Certificates" },
  ],
  instructor: [{ to: "/instructor", label: "My courses" }],
  admin: [{ to: "/admin", label: "Administration" }],
};

function Layout({ children }) {
  const { role, signOut } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-6 px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <GraduationCap className="h-6 w-6 text-brand-600" aria-hidden="true" />
            Learning Management System
          </Link>
          <nav aria-label="Main" className="flex flex-1 items-center gap-4 text-sm">
            {(NAV[role] || []).map((item) => (
              <Link key={item.to} to={item.to} className="text-slate-600 hover:text-slate-900">
                {item.label}
              </Link>
            ))}
          </nav>
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">{children}</main>
    </div>
  );
}

function Guarded({ roles, children }) {
  return (
    <RequireRole roles={roles}>
      <Layout>{children}</Layout>
    </RequireRole>
  );
}

function Area({ title }) {
  return <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>;
}

function Home() {
  const { role } = useAuth();
  return <Navigate to={role ? HOME_BY_ROLE[role] : "/login"} replace />;
}

function Login() {
  const { signIn, role } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (role) return <Navigate to={HOME_BY_ROLE[role]} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api.post("/auth/login", { email, password });
      signIn(data.access_token);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm text-slate-700">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm text-slate-700">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/learner"
        element={
          <Guarded roles={["learner"]}>
            <Area title="Learner area" />
          </Guarded>
        }
      />
      <Route
        path="/learner/certificates"
        element={
          <Guarded roles={["learner"]}>
            <Certificates />
          </Guarded>
        }
      />
      <Route
        path="/certificates"
        element={
          <Guarded roles={["learner"]}>
            <Certificates />
          </Guarded>
        }
      />
      <Route
        path="/courses/:courseId/quiz"
        element={
          <Guarded roles={["learner"]}>
            <Quiz />
          </Guarded>
        }
      />
      <Route
        path="/instructor"
        element={
          <Guarded roles={["instructor"]}>
            <Area title="Instructor area" />
          </Guarded>
        }
      />
      <Route
        path="/instructor/courses/:id/roster"
        element={
          <Guarded roles={["instructor"]}>
            <Roster />
          </Guarded>
        }
      />
      <Route
        path="/admin"
        element={
          <Guarded roles={["admin"]}>
            <AdminDashboard />
          </Guarded>
        }
      />
      <Route
        path="/admin/users"
        element={
          <Guarded roles={["admin"]}>
            <AdminUsers />
          </Guarded>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <Guarded roles={["admin"]}>
            <AdminCourses />
          </Guarded>
        }
      />
      <Route
        path="*"
        element={
          <main className="mx-auto max-w-4xl px-6 py-10">
            <EmptyState title="Nothing here yet" message="This page does not exist." />
          </main>
        }
      />
    </Routes>
  );
}
