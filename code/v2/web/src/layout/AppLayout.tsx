import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ROLE_LABELS, type Role } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../ui/Button';

interface NavSection {
  heading: string;
  roles?: Role[];
  links: { to: string; label: string }[];
}

const SECTIONS: NavSection[] = [
  {
    heading: 'My development',
    links: [
      { to: '/progress', label: 'Progress' },
      { to: '/skills', label: 'Skills' },
      { to: '/catalog', label: 'Catalog' },
      { to: '/training', label: 'My Training' },
    ],
  },
  { heading: 'Analysis', links: [{ to: '/gaps', label: 'Skill gaps' }] },
  { heading: 'Manage team', roles: ['manager'], links: [{ to: '/team', label: 'Team' }] },
  {
    heading: 'Administration',
    roles: ['admin'],
    links: [
      { to: '/admin/employees', label: 'Employees' },
      { to: '/admin/departments', label: 'Departments' },
      { to: '/admin/skills', label: 'Skills catalog' },
      { to: '/admin/programs', label: 'Programs' },
      { to: '/admin/job-roles', label: 'Job roles' },
    ],
  },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  if (!user) return null;

  const sections = SECTIONS.filter((section) => !section.roles || section.roles.includes(user.role));

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4">
          <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">
              ST
            </span>
            SkillTrack
          </span>
          <Button
            variant="secondary"
            size="sm"
            className="lg:hidden"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </Button>
        </div>
        <div className={`${menuOpen ? 'block' : 'hidden'} lg:flex lg:min-h-0 lg:flex-1 lg:flex-col`}>
          <nav aria-label="Main" className="space-y-6 px-3 py-2 lg:flex-1 lg:overflow-y-auto">
            {sections.map((section) => (
              <div key={section.heading}>
                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {section.heading}
                </p>
                <ul className="space-y-1">
                  {section.links.map((link) => (
                    <li key={link.to}>
                      <NavLink
                        to={link.to}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          `block rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`
                        }
                      >
                        {link.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="border-t border-slate-200 p-4">
            <p className="truncate text-sm font-semibold">{user.full_name}</p>
            <p className="mb-3 text-xs text-slate-500">{ROLE_LABELS[user.role]}</p>
            <Button variant="secondary" size="sm" className="w-full" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
