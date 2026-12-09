import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Certificates from "./pages/learner/Certificates";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/certificates" element={<Certificates />} />
        <Route path="*" element={<Navigate to="/certificates" replace />} />
      </Routes>
    </Layout>
  );
}
