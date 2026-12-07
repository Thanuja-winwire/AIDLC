import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import CourseEditor from "./pages/instructor/CourseEditor.jsx";
import InstructorCourses from "./pages/instructor/InstructorCourses.jsx";

const STAFF = ["instructor", "admin"];

export default function App() {
  return (
    <Routes>
      <Route element={<ProtectedRoute roles={STAFF} />}>
        <Route element={<Layout />}>
          <Route path="/instructor/courses" element={<InstructorCourses />} />
          <Route path="/instructor/courses/new" element={<CourseEditor />} />
          <Route path="/instructor/courses/:id/edit" element={<CourseEditor />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/instructor/courses" replace />} />
    </Routes>
  );
}
