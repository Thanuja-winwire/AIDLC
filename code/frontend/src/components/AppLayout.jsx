import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV = {
  client: [['/dashboard', 'Dashboard'], ['/projects', 'My Projects'], ['/contracts', 'Contracts']],
  freelancer: [['/dashboard', 'Dashboard'], ['/browse', 'Browse Projects'], ['/proposals', 'My Proposals'], ['/contracts', 'Contracts']],
  admin: [['/dashboard', 'Dashboard'], ['/admin/users', 'Users'], ['/admin/overview', 'Overview'], ['/contracts', 'Contracts']],
}

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = NAV[user.role] || []

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
          <div className="flex items-center gap-2 text-lg font-bold text-brand-700">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white" aria-hidden="true">F</span>
            FreelanceHub
          </div>
          <nav className="flex flex-1 flex-wrap gap-1" aria-label="Main">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <div className="text-sm font-semibold">{user.full_name}</div>
              <div className="text-xs capitalize text-slate-500">{user.role}</div>
            </div>
            <button onClick={() => { logout(); navigate('/login') }} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
