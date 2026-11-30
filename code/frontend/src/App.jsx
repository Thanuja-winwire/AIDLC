import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import AppShell from './components/AppShell.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import RequestListPage from './pages/RequestListPage.jsx';
import NewRequestPage from './pages/NewRequestPage.jsx';
import RequestDetailPage from './pages/RequestDetailPage.jsx';
import TechnicianSchedulePage from './pages/TechnicianSchedulePage.jsx';
import UserManagementPage from './pages/UserManagementPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/requests" element={<RequestListPage />} />
          <Route path="/requests/:id" element={<RequestDetailPage />} />
          <Route element={<ProtectedRoute roles={['CUSTOMER', 'ADMIN']} />}>
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['CUSTOMER']} />}>
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/requests/new" element={<NewRequestPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['TECHNICIAN']} />}>
            <Route path="/schedule" element={<TechnicianSchedulePage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
