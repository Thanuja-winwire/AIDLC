import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import RequireRole, { HOME_BY_ROLE } from "./auth/RequireRole.jsx";
import Layout from "./components/Layout.jsx";
import AdminCourses from "./pages/admin/AdminCourses.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import Roster from "./pages/instructor/Roster.jsx";
import Certificates from "./pages/learner/Certificates";

function AreaPlaceholder({ title }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        Nothing here yet. Features for this area arrive with their own stories.
      </p>
    </section>
  );
}

function Home() {
  const { role } = useAuth();
  return <Navigate to={role ? HOME_BY_ROLE[role] : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        element={
          <RequireRole roles={["learner", "instructor", "admin"]}>
            <Layout />
          </RequireRole>
        }
      >
        <Route
          path="/learner/certificates"
          element={
            <RequireRole roles={["learner"]}>
              <Certificates />
            </RequireRole>
          }
        />
        <Route
          path="/certificates"
          element={
            <RequireRole roles={["learner"]}>
              <Certificates />
            </RequireRole>
          }
        />
        <Route
          path="/learner/*"
          element={
            <RequireRole roles={["learner"]}>
              <AreaPlaceholder title="Learner area" />
            </RequireRole>
          }
        />
        <Route
          path="/instructor/courses/:id/roster"
          element={
            <RequireRole roles={["instructor"]}>
              <Roster />
            </RequireRole>
          }
        />
        <Route
          path="/instructor/*"
          element={
            <RequireRole roles={["instructor"]}>
              <AreaPlaceholder title="Instructor area" />
            </RequireRole>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireRole roles={["admin"]}>
              <AdminDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireRole roles={["admin"]}>
              <AdminUsers />
            </RequireRole>
          }
        />
        <Route
          path="/admin/courses"
          element={
            <RequireRole roles={["admin"]}>
              <AdminCourses />
            </RequireRole>
          }
        />
      </Route>
      <Route path="/login" element={<AreaPlaceholder title="Sign in" />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
