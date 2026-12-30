import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { homeFor, RequireRole } from './auth/RequireRole';
import { AppLayout } from './layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { EmptyState, ToastProvider } from './ui/States';

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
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
