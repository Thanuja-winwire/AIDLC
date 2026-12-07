import { BookOpen, LogOut } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link to="/instructor/courses" className="flex items-center gap-2 text-lg font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <BookOpen size={18} />
            </span>
            LMS
          </Link>
          <div className="flex items-center gap-4 text-sm text-slate-600">
            {user && <span className="rounded-full bg-slate-100 px-3 py-1 capitalize">{user.role}</span>}
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
