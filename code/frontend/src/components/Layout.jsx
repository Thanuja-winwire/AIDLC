import { NavLink, Outlet } from "react-router-dom";
import {
  Building2, CarFront, ClipboardList, FileBarChart, Gauge, History, LogOut, ParkingCircle,
  ShieldAlert, Tag, Users, DoorOpen, CalendarClock, ScrollText,
} from "lucide-react";
import { useAuth } from "../auth.jsx";

const NAV = {
  ADMIN: [
    { to: "/admin/areas", label: "Areas & Slots", icon: Building2 },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/tariffs", label: "Tariffs", icon: Tag },
    { to: "/violations", label: "Violations", icon: ShieldAlert },
    { to: "/admin/reports", label: "Reports", icon: FileBarChart },
    { to: "/admin/audit", label: "Audit Log", icon: ScrollText },
  ],
  ATTENDANT: [
    { to: "/attendant/gate", label: "Entry & Exit", icon: DoorOpen },
    { to: "/attendant/availability", label: "Availability", icon: Gauge },
    { to: "/violations", label: "Violations", icon: ShieldAlert },
  ],
  CUSTOMER: [
    { to: "/customer/vehicles", label: "My Vehicles", icon: CarFront },
    { to: "/customer/reservations", label: "Reservations", icon: CalendarClock },
    { to: "/customer/history", label: "History & Fees", icon: History },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const items = NAV[user.role] || [];
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 text-slate-300 md:flex">
        <div className="flex items-center gap-2 px-6 py-5 text-white">
          <ParkingCircle className="h-7 w-7 text-brand-500" />
          <span className="text-lg font-bold tracking-tight">ParkWise</span>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-brand-600 text-white" : "hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-4">
          <p className="truncate text-sm font-medium text-white">{user.full_name}</p>
          <p className="mb-3 text-xs capitalize text-slate-400">{user.role.toLowerCase()}</p>
          <button onClick={logout} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <span className="flex items-center gap-2 font-bold"><ParkingCircle className="h-5 w-5 text-brand-600" /> ParkWise</span>
          <button onClick={logout} className="btn-secondary !px-3 !py-1.5"><LogOut className="h-4 w-4" /></button>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-2 md:hidden">
          {items.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600"}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
