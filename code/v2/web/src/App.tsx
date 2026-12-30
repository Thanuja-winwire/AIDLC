import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { homeFor, RequireRole } from './auth/RequireRole';
import { AppLayout } from './layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DepartmentsPage } from './pages/admin/DepartmentsPage';
import { EmployeesPage } from './pages/admin/EmployeesPage';
import { JobRolesPage } from './pages/admin/JobRolesPage';
import { ProgramsPage } from './pages/admin/ProgramsPage';
import { AdminSkillsPage } from './pages/admin/SkillsPage';
import { MyGapsPage } from './pages/gaps/MyGapsPage';
import { OrganisationGapsPage } from './pages/gaps/OrganisationGapsPage';
import { OrganisationMemberGapsPage } from './pages/gaps/OrganisationMemberGapsPage';
import { SkillGapsLayout } from './pages/gaps/SkillGapsLayout';
import { TeamGapsPage } from './pages/gaps/TeamGapsPage';
import { TeamMemberGapsPage } from './pages/gaps/TeamMemberGapsPage';
import { CatalogPage } from './pages/my/CatalogPage';
import { ProgressPage } from './pages/my/ProgressPage';
import { SkillsPage } from './pages/my/SkillsPage';
import { TrainingPage } from './pages/my/TrainingPage';
import { TeamMemberPage } from './pages/team/TeamMemberPage';
import { TeamPage } from './pages/team/TeamPage';
import { EmptyState, ToastProvider } from './ui/States';

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

/** "Skill gaps" opens the widest view the user may see (WR-04). */
function GapsHome() {
  const { user } = useAuth();
  const target = user?.role === 'manager' ? '/gaps/team' : user?.role === 'admin' ? '/gaps/organisation' : '/gaps/me';
  return <Navigate to={target} replace />;
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireRole />}>
            <Route element={<AppLayout />}>
              <Route index element={<Home />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="skills" element={<SkillsPage />} />
              <Route path="catalog" element={<CatalogPage />} />
              <Route path="training" element={<TrainingPage />} />
              <Route path="gaps" element={<SkillGapsLayout />}>
                <Route index element={<GapsHome />} />
                <Route path="me" element={<MyGapsPage />} />
                <Route element={<RequireRole roles={['manager']} />}>
                  <Route path="team" element={<TeamGapsPage />} />
                  <Route path="team/:id" element={<TeamMemberGapsPage />} />
                </Route>
                <Route element={<RequireRole roles={['admin']} />}>
                  <Route path="organisation" element={<OrganisationGapsPage />} />
                  <Route path="organisation/:userId" element={<OrganisationMemberGapsPage />} />
                </Route>
              </Route>
              <Route element={<RequireRole roles={['manager']} />}>
                <Route path="team" element={<TeamPage />} />
                <Route path="team/:id" element={<TeamMemberPage />} />
              </Route>
              <Route element={<RequireRole roles={['admin']} />}>
                <Route path="admin/employees" element={<EmployeesPage />} />
                <Route path="admin/departments" element={<DepartmentsPage />} />
                <Route path="admin/skills" element={<AdminSkillsPage />} />
                <Route path="admin/programs" element={<ProgramsPage />} />
                <Route path="admin/job-roles" element={<JobRolesPage />} />
              </Route>
              <Route
                path="*"
                element={<EmptyState title="Page not found" message="Choose a page from the menu to continue." />}
              />
            </Route>
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
