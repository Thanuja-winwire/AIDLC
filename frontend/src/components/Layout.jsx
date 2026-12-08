import { NavLink, Outlet } from "react-router-dom";
import { LogOut, WashingMachine } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

const NAV = {
  admin: [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/feedback", label: "Feedback" },
  ],
  staff: [{ to: "/manage/orders", label: "Orders" }],
  customer: [{ to: "/orders", label: "My orders" }],
  delivery_partner: [{ to: "/tasks", label: "My tasks" }],
};

// Used as a route layout (renders <Outlet />), or directly with `title` and `children` (US-4).
export default function Layout({ title, children }) {
  const { user, signOut } = useAuth();
  const links = NAV[user?.role] || [{ to: "/orders", label: "My orders" }];
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-8">
            <span className="flex items-center gap-2 text-lg font-semibold text-indigo-600">
              <WashingMachine size={22} /> Laundry Service
            </span>
            <nav className="flex gap-1">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-600 hover:bg-slate-100"
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        {title && <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>}
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
