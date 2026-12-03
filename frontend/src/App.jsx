import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Catalog from "./pages/admin/Catalog.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/admin/catalog" replace />} />
        <Route path="/admin/catalog" element={<Catalog />} />
        <Route path="*" element={<Navigate to="/admin/catalog" replace />} />
      </Routes>
    </Layout>
  );
}
