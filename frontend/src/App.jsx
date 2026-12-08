import { Route, Routes } from "react-router-dom";
import ManageOrderDetail from "./pages/ManageOrderDetail";
import ManageOrderNew from "./pages/ManageOrderNew";
import ServicesPage from "./pages/ServicesPage";

function NotFound() {
  return <p className="p-8 text-sm text-slate-500">Page not found.</p>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/manage/orders/new" element={<ManageOrderNew />} />
      <Route path="/manage/orders/:id" element={<ManageOrderDetail />} />
      <Route path="/admin/services" element={<ServicesPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
