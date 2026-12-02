import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './features/auth/AuthContext.jsx'
import { Spinner } from './components/ui.jsx'
import Layout from './components/Layout.jsx'
import LoginPage from './features/auth/LoginPage.jsx'
import DashboardPage from './features/dashboard/DashboardPage.jsx'
import CustomersPage from './features/customers/CustomersPage.jsx'
import CustomerDetailPage from './features/customers/CustomerDetailPage.jsx'
import LeadsPage from './features/leads/LeadsPage.jsx'
import LeadDetailPage from './features/leads/LeadDetailPage.jsx'
import PipelinePage from './features/pipeline/PipelinePage.jsx'
import RemindersPage from './features/reminders/RemindersPage.jsx'
import ReportsPage from './features/reports/ReportsPage.jsx'
import UsersPage from './features/users/UsersPage.jsx'

function ProtectedRoute({ adminOnly, children }) {
  const { user, loading, isAdmin } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />
        <Route path="/leads" element={<LeadsPage />} />
        <Route path="/leads/:id" element={<LeadDetailPage />} />
        <Route path="/pipeline" element={<PipelinePage />} />
        <Route path="/reminders" element={<RemindersPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/users" element={<ProtectedRoute adminOnly><UsersPage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
