import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import ServicesPage from './pages/ServicesPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/services" element={<ServicesPage />} />
          <Route path="*" element={<Navigate to="/admin/services" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
