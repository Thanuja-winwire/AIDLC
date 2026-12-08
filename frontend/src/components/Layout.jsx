import { createContext, useContext } from "react";
import { NavLink, Outlet, useInRouterContext } from "react-router-dom";
import { LogOut, WashingMachine } from "lucide-react";
import { useOptionalAuth } from "../auth/AuthContext";

const NAV = {
  admin: [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/feedback", label: "Feedback" },
    { to: "/manage/orders", label: "Orders" },
    { to: "/admin/services", label: "Services" },
  ],
  staff: [{ to: "/manage/orders", label: "Orders" }],
  customer: [{ to: "/orders", label: "My orders" }],
  delivery_partner: [{ to: "/tasks", label: "My tasks" }],
};

// Used as a route layout (renders <Outlet />), or directly with `title` and `children` (US-4).
// True inside a Layout, so pages that wrap themselves in <Layout title=...> while also being routed
// under the shared layout route render only their title and content, not a second header.
const InsideLayout = createContext(false);

function PageTitle({ title, subtitle, actions }) {
  if (!title && !actions) return null;
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {title && <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>}
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export default function Layout({ title, subtitle, actions, children }) {
  const inside = useContext(InsideLayout);
  const { user, signOut } = useOptionalAuth();
  const inRouter = useInRouterContext(); // navigation links need a Router; pages may render without one
  if (inside) {
    return (
      <>
        <PageTitle title={title} subtitle={subtitle} actions={actions} />
        {children}
      </>
    );
  }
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
              {inRouter &&
                links.map((l) => (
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
            hidden={!signOut}
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <InsideLayout.Provider value={true}>
          <PageTitle title={title} subtitle={subtitle} actions={actions} />
          {children ?? <Outlet />}
        </InsideLayout.Provider>
      </main>
    </div>
  );
}
