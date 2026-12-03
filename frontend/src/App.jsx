import { Navigate, Route, Routes } from "react-router-dom";
import OrderDetail from "./pages/staff/OrderDetail.jsx";

export default function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">Laundry Service</span>
        <span className="muted">Staff</span>
      </header>
      <main className="container">
        <Routes>
          <Route path="/staff/orders/:orderId" element={<OrderDetail />} />
          <Route path="*" element={<Navigate to="/staff/orders/1" replace />} />
        </Routes>
      </main>
    </div>
  );
}
