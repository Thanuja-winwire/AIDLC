import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Orders from "./pages/staff/Orders.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/staff/orders" element={<Orders />} />
        <Route path="*" element={<Navigate to="/staff/orders" replace />} />
      </Routes>
    </Layout>
  );
}
