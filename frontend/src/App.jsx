import { Link, Route, Routes } from "react-router-dom";
import { GraduationCap } from "lucide-react";

import Quiz from "./pages/learner/Quiz.jsx";
import EmptyState from "./components/ui/EmptyState.jsx";

function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-2 px-6 py-4">
          <GraduationCap className="h-6 w-6 text-brand-600" aria-hidden="true" />
          <Link to="/" className="text-lg font-semibold tracking-tight">
            Learning Management System
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/courses/:courseId/quiz" element={<Quiz />} />
        <Route
          path="*"
          element={
            <EmptyState
              title="Nothing here yet"
              message="Open a course quiz at /courses/<course id>/quiz."
            />
          }
        />
      </Routes>
    </Layout>
  );
}
