import { BarChart3, Car, CalendarClock, ClipboardList, LayoutGrid, LogOut, MapPin, ParkingCircle, ShieldAlert, Tag, Users, type LucideIcon } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { titleCase } from '../lib/format'
import type { Role } from '../types'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  roles: Role[]
}

const NAV: NavItem[] = [
  { to: '/occupancy', label: 'Occupancy', icon: LayoutGrid, roles: ['admin', 'attendant', 'customer'] },
  { to: '/sessions', label: 'Sessions', icon: ClipboardList, roles: ['admin', 'attendant', 'customer'] },
  { to: '/reservations', label: 'Reservations', icon: CalendarClock, roles: ['admin', 'attendant', 'customer'] },
  { to: '/vehicles', label: 'Vehicles', icon: Car, roles: ['admin', 'attendant', 'customer'] },
  { to: '/violations', label: 'Violations', icon: ShieldAlert, roles: ['admin', 'attendant', 'customer'] },
  { to: '/areas', label: 'Areas & slots', icon: MapPin, roles: ['admin'] },
  { to: '/rates', label: 'Rates', icon: Tag, roles: ['admin'] },
  { to: '/reports', label: 'Reports', icon: BarChart3, roles: ['admin'] },
  { to: '/users', label: 'Users', icon: Users, roles: ['admin'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  if (!user) return null
  const items = NAV.filter((n) => n.roles.includes(user.role))

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white md:fixed md:inset-y-0 md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-5 py-4">
          <span className="rounded-lg bg-indigo-600 p-1.5 text-white">
            <ParkingCircle className="h-5 w-5" />
          </span>
          <span className="text-base font-semibold text-slate-900">ParkWise</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible" aria-label="Main">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden border-t border-slate-200 p-4 md:absolute md:bottom-0 md:block md:w-full">
          <p className="truncate text-sm font-medium text-slate-900">{user.full_name}</p>
          <p className="mb-3 text-xs text-slate-500">{titleCase(user.role)}</p>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 md:ml-60">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          <span className="text-sm text-slate-600">
            {user.full_name} · {titleCase(user.role)}
          </span>
          <button onClick={logout} className="flex items-center gap-1 text-sm text-slate-600">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
        <div className="mx-auto max-w-6xl p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
