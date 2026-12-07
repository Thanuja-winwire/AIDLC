import { Sparkles } from "lucide-react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { EmptyState } from "./components/ui";
import { ROLE_HOME, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyCertificate from "./pages/VerifyCertificate";
import Certificates from "./pages/student/Certificates";
import QuizTake from "./pages/student/QuizTake";
import CourseEditor from "./pages/instructor/CourseEditor.jsx";
import InstructorCourses from "./pages/instructor/InstructorCourses.jsx";

// Placeholder role homes: replaced by the real pages as the other stories are merged.
function Placeholder({ title }) {
  return (
    <EmptyState
      icon={Sparkles}
      title={title}
      text="This area is being built. You are signed in with the right role to see it."
    />
  );
}

function Home() {
  const { user } = useAuth();
  if (user) return <Navigate to={ROLE_HOME[user.role] || "/login"} replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify/:code?" element={<VerifyCertificate />} />
        <Route path="/" element={<Home />} />

        <Route element={<ProtectedRoute roles={["student"]} />}>
          <Route path="/my-courses" element={<Placeholder title="My courses" />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/quizzes/:quizId" element={<QuizTake />} />
        </Route>
        <Route element={<ProtectedRoute roles={["instructor", "admin"]} />}>
          <Route path="/instructor/courses" element={<InstructorCourses />} />
          <Route path="/instructor/courses/new" element={<CourseEditor />} />
          <Route path="/instructor/courses/:id/edit" element={<CourseEditor />} />
        </Route>
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<Placeholder title="Admin dashboard" />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
