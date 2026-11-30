import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, LogOut, Package, ShieldCheck, Users, CalendarClock } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['CUSTOMER', 'TECHNICIAN', 'ADMIN'], end: true },
  { to: '/products', label: 'Products', icon: Package, roles: ['CUSTOMER', 'ADMIN'] },
  { to: '/requests', label: 'Service requests', icon: ClipboardList, roles: ['CUSTOMER', 'TECHNICIAN', 'ADMIN'] },
  { to: '/schedule', label: 'My schedule', icon: CalendarClock, roles: ['TECHNICIAN'] },
  { to: '/admin/users', label: 'Users', icon: Users, roles: ['ADMIN'] },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV.filter((n) => n.roles.includes(user.role));

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white md:fixed md:inset-y-0 md:w-64 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <ShieldCheck size={20} />
          </div>
          <span className="text-lg font-semibold text-slate-900">WarrantyHub</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden border-t border-slate-200 p-4 md:absolute md:inset-x-0 md:bottom-0 md:block">
          <p className="truncate font-medium text-slate-900">{user.name}</p>
          <p className="mb-3 text-xs capitalize text-slate-500">{user.role.toLowerCase()}</p>
          <button className="btn-secondary w-full" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 md:ml-64">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          <span className="text-sm text-slate-600">{user.name}</span>
          <button className="btn-secondary" onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
        <div className="mx-auto max-w-6xl p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
