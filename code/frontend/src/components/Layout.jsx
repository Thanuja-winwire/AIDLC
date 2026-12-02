import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, Bell, Briefcase, Columns3, LayoutDashboard, LogOut, Menu, Target, UserCog, Users } from 'lucide-react'
import { useAuth } from '../features/auth/AuthContext.jsx'
import NotificationBell from '../features/reminders/NotificationBell.jsx'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/leads', label: 'Leads', icon: Target },
  { to: '/pipeline', label: 'Pipeline', icon: Columns3 },
  { to: '/reminders', label: 'Reminders', icon: Bell },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/users', label: 'Users', icon: UserCog, admin: true },
]

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  const [open, setOpen] = useState(false)
  const items = nav.filter((n) => !n.admin || isAdmin)

  return (
    <div className="min-h-screen lg:flex">
      <aside className={`${open ? 'block' : 'hidden'} border-r border-slate-200 bg-white lg:block lg:w-60 lg:shrink-0`}>
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="rounded-lg bg-brand-600 p-1.5 text-white"><Briefcase className="h-5 w-5" /></div>
          <span className="text-lg font-semibold">CRM</span>
        </div>
        <nav className="space-y-1 px-3 pb-4">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Icon className="h-4 w-4" />{label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" aria-label="Menu" onClick={() => setOpen(!open)}><Menu className="h-5 w-5" /></button>
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <div className="text-right text-sm leading-tight">
              <p className="font-medium">{user?.name}</p>
              <p className="text-xs text-slate-500">{isAdmin ? 'Admin' : 'Sales Executive'}</p>
            </div>
            <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><LogOut className="h-5 w-5" /></button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
