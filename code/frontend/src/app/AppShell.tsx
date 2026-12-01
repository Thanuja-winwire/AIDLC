import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, HeartHandshake, History, LayoutDashboard, ListChecks, LogOut, Package, Search, Truck, Users, ClipboardList } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { NotificationList, Role } from "../api/types";
import { formatDateTime } from "../lib/format";
import { useAuth } from "./AuthContext";

const NAV: Record<Role, { to: string; text: string; icon: any }[]> = {
  DONOR: [
    { to: "/donor/listings", text: "My listings", icon: Package },
    { to: "/history", text: "History", icon: History },
  ],
  NGO: [
    { to: "/ngo/browse", text: "Browse food", icon: Search },
    { to: "/ngo/requests", text: "My requests", icon: ClipboardList },
    { to: "/history", text: "History", icon: History },
  ],
  VOLUNTEER: [
    { to: "/volunteer/tasks", text: "Task board", icon: ListChecks },
    { to: "/volunteer/deliveries", text: "My deliveries", icon: Truck },
    { to: "/history", text: "History", icon: History },
  ],
  ADMIN: [
    { to: "/admin/dashboard", text: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/users", text: "Users", icon: Users },
    { to: "/admin/history", text: "All history", icon: History },
  ],
};

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<NotificationList>("/notifications"),
    refetchInterval: 30_000,
  });
  const readAll = useMutation({
    mutationFn: () => api("/notifications/read-all", { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
  const unread = data?.unread_count ?? 0;
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        className="relative rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            {unread > 0 && (
              <button onClick={() => readAll.mutate()} className="text-xs font-medium text-brand-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {(data?.items ?? []).slice(0, 6).map((n) => (
              <li key={n.id} className={`px-4 py-3 text-sm ${n.is_read ? "text-slate-500" : "bg-brand-50/50 text-slate-800"}`}>
                <p>{n.message}</p>
                <p className="mt-0.5 text-xs text-slate-400">{formatDateTime(n.created_at)}</p>
              </li>
            ))}
            {!data?.items.length && <li className="px-4 py-8 text-center text-sm text-slate-400">You're all caught up</li>}
          </ul>
          <Link to="/notifications" onClick={() => setOpen(false)} className="block border-t border-slate-100 px-4 py-2.5 text-center text-sm font-medium text-brand-600 hover:bg-slate-50">
            View all
          </Link>
        </div>
      )}
    </div>
  );
}

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold text-brand-700">
            <HeartHandshake className="h-6 w-6" /> Food Rescue
          </Link>
          <nav className="flex flex-1 gap-1 overflow-x-auto">
            {NAV[user.role].map(({ to, text, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                <Icon className="h-4 w-4" /> {text}
              </NavLink>
            ))}
          </nav>
          <NotificationBell />
          <div className="hidden text-right text-xs leading-tight sm:block">
            <p className="font-medium text-slate-800">{user.org_name ?? user.contact_name ?? user.email}</p>
            <p className="text-slate-500">{user.role.toLowerCase()}</p>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            aria-label="Sign out"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
