import { Route, Routes } from 'react-router-dom';
import { AdminCoursesPage } from './admin/AdminCoursesPage';
import { UsersPage } from './admin/UsersPage';
import { LoginPage } from './auth/LoginPage';
import { RegisterPage } from './auth/RegisterPage';
import { GuestOnly, HomeRedirect, RequireAuth, RequireRole } from './auth/RouteGuards';
import { AppLayout } from './components/AppLayout';
import { NotFoundPage } from './components/NotFoundPage';
import { CourseEditorPage } from './course-editor/CourseEditorPage';
import { ProgressPage } from './instructor/ProgressPage';
import { TeachPage } from './instructor/TeachPage';
import { CatalogPage } from './learner/CatalogPage';
import { CertificatesPage } from './learner/CertificatesPage';
import { CourseDetailPage } from './learner/CourseDetailPage';
import { LearnPage } from './learner/LearnPage';
import { MyCoursesPage } from './learner/MyCoursesPage';
import { QuizPage } from './learner/QuizPage';
import { VerificationLayout } from './verification/VerificationLayout';
import { VerifyPage } from './verification/VerifyPage';

export function App() {
  return (
    <Routes>
      {/* Public: open to visitors and signed-in users alike. */}
      <Route element={<VerificationLayout />}>
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/verify/:certificateNumber" element={<VerifyPage />} />
      </Route>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          <Route element={<RequireRole roles={['LEARNER']} />}>
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/courses/:courseId" element={<CourseDetailPage />} />
            <Route path="/courses/:courseId/learn" element={<LearnPage />} />
            <Route path="/courses/:courseId/quizzes/:quizId" element={<QuizPage />} />
            <Route path="/my-courses" element={<MyCoursesPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
          </Route>
          <Route element={<RequireRole roles={['INSTRUCTOR']} />}>
            <Route path="/teach" element={<TeachPage />} />
            <Route path="/teach/courses/:courseId" element={<CourseEditorPage />} />
            <Route path="/teach/courses/:courseId/progress" element={<ProgressPage />} />
          </Route>
          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/courses" element={<AdminCoursesPage />} />
            <Route path="/admin/courses/:courseId" element={<CourseEditorPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
