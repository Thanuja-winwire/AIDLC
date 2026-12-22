import { Route, Routes } from 'react-router-dom';
import { LoginPage } from './auth/LoginPage';
import { RegisterPage } from './auth/RegisterPage';
import { GuestOnly, HomeRedirect, RequireAuth, RequireRole } from './auth/RouteGuards';
import { AppLayout } from './components/AppLayout';
import { NotFoundPage } from './components/NotFoundPage';
import { CatalogPage } from './learner/CatalogPage';
import { CertificatesPage } from './learner/CertificatesPage';
import { CourseDetailPage } from './learner/CourseDetailPage';
import { LearnPage } from './learner/LearnPage';
import { MyCoursesPage } from './learner/MyCoursesPage';
import { QuizPage } from './learner/QuizPage';

export function App() {
  return (
    <Routes>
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
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
