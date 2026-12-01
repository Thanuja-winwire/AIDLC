import { Navigate, Route, Routes } from "react-router-dom";
import AllHistory from "../pages/admin/AllHistory";
import Dashboard from "../pages/admin/Dashboard";
import Users from "../pages/admin/Users";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ListingForm from "../pages/donor/ListingForm";
import ListingRequests from "../pages/donor/ListingRequests";
import MyListings from "../pages/donor/MyListings";
import BrowseListings from "../pages/ngo/BrowseListings";
import ListingDetail from "../pages/ngo/ListingDetail";
import MyRequests from "../pages/ngo/MyRequests";
import History from "../pages/shared/History";
import Notifications from "../pages/shared/Notifications";
import MyDeliveries from "../pages/volunteer/MyDeliveries";
import TaskBoard from "../pages/volunteer/TaskBoard";
import { AppShell } from "./AppShell";
import { homePathFor, useAuth } from "./AuthContext";
import { ProtectedRoute } from "./ProtectedRoute";

function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? homePathFor(user.role) : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/history" element={<History />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route element={<ProtectedRoute roles={["DONOR"]} />}>
            <Route path="/donor/listings" element={<MyListings />} />
            <Route path="/donor/listings/new" element={<ListingForm />} />
            <Route path="/donor/listings/:id/edit" element={<ListingForm />} />
            <Route path="/donor/listings/:id/requests" element={<ListingRequests />} />
          </Route>
          <Route element={<ProtectedRoute roles={["NGO"]} />}>
            <Route path="/ngo/browse" element={<BrowseListings />} />
            <Route path="/ngo/listings/:id" element={<ListingDetail />} />
            <Route path="/ngo/requests" element={<MyRequests />} />
          </Route>
          <Route element={<ProtectedRoute roles={["VOLUNTEER"]} />}>
            <Route path="/volunteer/tasks" element={<TaskBoard />} />
            <Route path="/volunteer/deliveries" element={<MyDeliveries />} />
          </Route>
          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/users" element={<Users />} />
            <Route path="/admin/history" element={<AllHistory />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
