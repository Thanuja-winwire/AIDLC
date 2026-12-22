/** API data types, as returned by portal-api. Dates are ISO 8601 strings. */

export type Role = 'LEARNER' | 'INSTRUCTOR' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
}

export interface LessonInput {
  title: string;
  content: string;
  videoUrl: string | null;
}

export interface Lesson extends LessonInput {
  id: string;
  position: number;
}

export interface QuizInput {
  title: string;
  passMark: number;
  questions: { text: string; options: { text: string; isCorrect: boolean }[] }[];
}

export interface ManagedQuiz {
  id: string;
  title: string;
  passMark: number;
  questions: {
    id: string;
    text: string;
    options: { id: string; text: string; isCorrect: boolean }[];
  }[];
}

export interface LearnerQuiz {
  id: string;
  title: string;
  passMark: number;
  questions: { id: string; text: string; options: { id: string; text: string }[] }[];
}

export interface ManagedCourseSummary {
  id: string;
  title: string;
  instructorName: string;
  published: boolean;
  lessonCount: number;
  quizCount: number;
}

export interface ManagedCourse {
  id: string;
  title: string;
  description: string;
  instructorName: string;
  published: boolean;
  lessons: Lesson[];
  quizzes: ManagedQuiz[];
}

export interface CatalogCourse {
  id: string;
  title: string;
  description: string;
  instructorName: string;
  lessonCount: number;
  quizCount: number;
  enrolled: boolean;
}

export interface CourseDetail extends CatalogCourse {
  lessons: { id: string; title: string }[];
  quizzes: { id: string; title: string }[];
}

export interface Enrollment {
  courseId: string;
  enrolledAt: string;
}

export interface Progress {
  completedLessons: number;
  totalLessons: number;
  passedQuizzes: number;
  totalQuizzes: number;
  percent: number;
  completed: boolean;
}

export interface MyCourse {
  id: string;
  title: string;
  instructorName: string;
  progress: Progress;
}

export interface LearnView {
  id: string;
  title: string;
  lessons: (Lesson & { completed: boolean })[];
  quizzes: {
    id: string;
    title: string;
    passMark: number;
    passed: boolean;
    bestScore: number | null;
  }[];
  progress: Progress;
  certificateId: string | null;
}

export interface Answer {
  questionId: string;
  optionId: string;
}

export interface Certificate {
  id: string;
  number: string;
  courseId: string;
  courseTitle: string;
  learnerName: string;
  completedAt: string;
}

/** What anyone can see about a certificate, without signing in. */
export type VerifiedCertificate = Pick<
  Certificate,
  'number' | 'learnerName' | 'courseTitle' | 'completedAt'
>;

export interface CompletionResponse {
  progress: Progress;
  certificate: Certificate | null;
}

export interface AttemptResponse {
  result: { scorePercent: number; passed: boolean; hasPassed: boolean };
  progress: Progress;
  certificate: Certificate | null;
}

export interface CourseProgressReport {
  courseId: string;
  courseTitle: string;
  learners: {
    learnerId: string;
    name: string;
    email: string;
    progress: Progress;
    quizzes: { quizId: string; title: string; bestScore: number | null; passed: boolean }[];
  }[];
}
