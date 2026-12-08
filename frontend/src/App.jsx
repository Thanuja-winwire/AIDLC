import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import NewOrderPage from './pages/NewOrderPage.jsx'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/orders/new" element={<NewOrderPage />} />
        <Route path="*" element={<Navigate to="/orders/new" replace />} />
      </Routes>
    </Layout>
  )
}
