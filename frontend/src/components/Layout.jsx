import { GraduationCap, LogOut } from "lucide-react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { ROLE_HOME, useAuth } from "../context/AuthContext";
import { Badge, Button } from "./ui";

const NAV = {
  student: [
    { to: "/", label: "Catalog" },
    { to: "/my-courses", label: "My courses" },
    { to: "/certificates", label: "Certificates" },
  ],
  instructor: [
    { to: "/", label: "Catalog" },
    { to: "/instructor/courses", label: "My courses" },
  ],
  admin: [
    { to: "/", label: "Catalog" },
    { to: "/admin", label: "Dashboard" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/courses", label: "Courses" },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user ? NAV[user.role] || [] : [];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link to={user ? ROLE_HOME[user.role] : "/"} className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <GraduationCap className="h-6 w-6 text-indigo-600" aria-hidden="true" />
              LearnHub
            </Link>
            <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
              {links.map((l) => (
                <Link key={l.to} to={l.to} className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-medium text-slate-900">{user.name}</p>
                  <Badge tone="indigo">{user.role}</Badge>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                  Sign in
                </Link>
                <Link to="/register" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
