import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import Layout from "./components/Layout";
import HomeRedirect from "./components/HomeRedirect";
import { FullPageSpinner } from "./components/AuthUi.jsx";
import FeedbackForm from "./components/FeedbackForm";
import DashboardPage from "./pages/DashboardPage";
import FeedbackPage from "./pages/FeedbackPage";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NewOrderPage from "./pages/NewOrderPage.jsx";
import OrdersPage from "./pages/OrdersPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import RegisterPage from "./pages/RegisterPage.jsx";
import UsersPage from "./pages/UsersPage";
import ManageOrderDetail from "./pages/ManageOrderDetail";
import ManageOrderNew from "./pages/ManageOrderNew";
import ServicesPage from "./pages/ServicesPage";
import TasksPage from "./pages/TasksPage";

function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// "/" shows the customer home (US-1); other roles keep the existing role-based redirect.
function HomeGate() {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "customer") return <HomePage />;
  return <HomeRedirect />;
}

// US-4: feedback form on its own route until the order detail page renders it for Delivered orders.
export function OrderFeedbackRoute() {
  const { id } = useParams();
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">{`Feedback for order #${id}`}</h1>
      <FeedbackForm orderId={id} />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<HomeGate />} />
      <Route element={<Layout />}>
        <Route path="/orders" element={<OrdersPage />} />
        <Route
          path="/orders/new"
          element={
            <RequireRole roles={["customer"]}>
              <NewOrderPage />
            </RequireRole>
          }
        />
        <Route
          path="/orders/:id/feedback"
          element={
            <RequireRole roles={["customer"]}>
              <OrderFeedbackRoute />
            </RequireRole>
          }
        />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <RequireRole roles={["admin"]}>
              <DashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/feedback"
          element={
            <RequireRole roles={["admin", "staff"]}>
              <FeedbackPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireRole roles={["admin"]}>
              <UsersPage />
            </RequireRole>
          }
        />
        {/* Staff side: order management (US-5, US-6), services (US-7), deliveries (US-10) */}
        <Route
          path="/manage/orders"
          element={
            <RequireRole roles={["staff", "admin"]}>
              <OrdersPage />
            </RequireRole>
          }
        />
        <Route
          path="/manage/orders/new"
          element={
            <RequireRole roles={["staff", "admin"]}>
              <ManageOrderNew />
            </RequireRole>
          }
        />
        <Route
          path="/manage/orders/:id"
          element={
            <RequireRole roles={["staff", "admin"]}>
              <ManageOrderDetail />
            </RequireRole>
          }
        />
        <Route
          path="/admin/services"
          element={
            <RequireRole roles={["admin"]}>
              <ServicesPage />
            </RequireRole>
          }
        />
        <Route
          path="/tasks"
          element={
            <RequireRole roles={["delivery_partner"]}>
              <TasksPage />
            </RequireRole>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
