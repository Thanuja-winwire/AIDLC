import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import FeedbackForm from './components/FeedbackForm'
import Layout from './components/Layout'

// Temporary route until US-3's order detail page renders the form for Delivered orders.
function OrderFeedbackRoute() {
  const { id } = useParams()
  return (
    <Layout title={`Feedback for order #${id}`}>
      <FeedbackForm orderId={id} />
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/orders/:id/feedback" element={<OrderFeedbackRoute />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
