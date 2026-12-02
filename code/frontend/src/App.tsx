import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import Areas from './pages/Areas'
import Login from './pages/Login'
import Occupancy from './pages/Occupancy'
import Rates from './pages/Rates'
import Register from './pages/Register'
import Reports from './pages/Reports'
import Reservations from './pages/Reservations'
import Sessions from './pages/Sessions'
import Users from './pages/Users'
import Vehicles from './pages/Vehicles'
import Violations from './pages/Violations'
import type { Role } from './types'

function Protected({ roles, children }: { roles?: Role[]; children: JSX.Element }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/occupancy" replace />
  return children
}

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/occupancy" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/occupancy" replace /> : <Register />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/occupancy" element={<Occupancy />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/reservations" element={<Reservations />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/violations" element={<Violations />} />
        <Route path="/areas" element={<Protected roles={['admin']}><Areas /></Protected>} />
        <Route path="/rates" element={<Protected roles={['admin']}><Rates /></Protected>} />
        <Route path="/reports" element={<Protected roles={['admin']}><Reports /></Protected>} />
        <Route path="/users" element={<Protected roles={['admin']}><Users /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/occupancy' : '/login'} replace />} />
    </Routes>
  )
}
