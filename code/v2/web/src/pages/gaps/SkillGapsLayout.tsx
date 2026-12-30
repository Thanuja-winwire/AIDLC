import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { PageHeader } from '../../ui/Card';

/** Page frame for every skill gap view, with tabs for the views this user may open. */
export function SkillGapsLayout() {
  const { user } = useAuth();
  if (!user) return null;

  const tabs = [{ to: '/gaps/me', label: 'My gaps' }];
  if (user.role === 'manager') tabs.push({ to: '/gaps/team', label: 'Team' });
  if (user.role === 'admin') tabs.push({ to: '/gaps/organisation', label: 'Organisation' });

  return (
    <>
      <PageHeader
        title="Skill gaps"
        description="How skills on the profile compare with what the job role requires."
      />
      {tabs.length > 1 && (
        <nav aria-label="Skill gap views" className="mb-6 flex gap-1 border-b border-slate-200">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `-mb-px border-b-2 px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isActive
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      )}
      <Outlet />
    </>
  );
}
