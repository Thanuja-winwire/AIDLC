import { Route, Routes } from "react-router-dom";
import ManageOrderDetail from "./pages/ManageOrderDetail";

function NotFound() {
  return <p className="p-8 text-sm text-slate-500">Page not found.</p>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/manage/orders/:id" element={<ManageOrderDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
