import { Navigate, Route, Routes } from "react-router-dom";
import { homeFor, useAuth } from "./auth.jsx";
import Layout from "./components/Layout.jsx";
import { Spinner } from "./components/ui.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import AreasPage from "./pages/admin/AreasPage.jsx";
import UsersPage from "./pages/admin/UsersPage.jsx";
import TariffsPage from "./pages/admin/TariffsPage.jsx";
import ReportsPage from "./pages/admin/ReportsPage.jsx";
import AuditPage from "./pages/admin/AuditPage.jsx";
import ViolationsPage from "./pages/ViolationsPage.jsx";
import GatePage from "./pages/attendant/GatePage.jsx";
import AvailabilityPage from "./pages/attendant/AvailabilityPage.jsx";
import VehiclesPage from "./pages/customer/VehiclesPage.jsx";
import ReservationsPage from "./pages/customer/ReservationsPage.jsx";
import HistoryPage from "./pages/customer/HistoryPage.jsx";

// Client-side guard is UX only; the backend enforces roles on every endpoint.
function Guard({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return <Navigate to={user ? homeFor(user.role) : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route path="/admin/areas" element={<Guard roles={["ADMIN"]}><AreasPage /></Guard>} />
        <Route path="/admin/users" element={<Guard roles={["ADMIN"]}><UsersPage /></Guard>} />
        <Route path="/admin/tariffs" element={<Guard roles={["ADMIN"]}><TariffsPage /></Guard>} />
        <Route path="/admin/reports" element={<Guard roles={["ADMIN"]}><ReportsPage /></Guard>} />
        <Route path="/admin/audit" element={<Guard roles={["ADMIN"]}><AuditPage /></Guard>} />
        <Route path="/violations" element={<Guard roles={["ADMIN", "ATTENDANT", "CUSTOMER"]}><ViolationsPage /></Guard>} />
        <Route path="/attendant/gate" element={<Guard roles={["ATTENDANT", "ADMIN"]}><GatePage /></Guard>} />
        <Route path="/attendant/availability" element={<Guard roles={["ATTENDANT", "ADMIN"]}><AvailabilityPage /></Guard>} />
        <Route path="/customer/vehicles" element={<Guard roles={["CUSTOMER"]}><VehiclesPage /></Guard>} />
        <Route path="/customer/reservations" element={<Guard roles={["CUSTOMER"]}><ReservationsPage /></Guard>} />
        <Route path="/customer/history" element={<Guard roles={["CUSTOMER"]}><HistoryPage /></Guard>} />
      </Route>
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
