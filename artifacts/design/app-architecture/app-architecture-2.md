# Application Architecture: Meridian Learning Portal (Version 2)

## Overview
Two independently run applications in one repository, sharing no code. Version 2 adds public certificate verification to both. It is built in `code/v2/`, starting from a copy of version 1.

| Unit | Folder | Technology | Local port |
|---|---|---|---|
| portal-api | `code/v2/api` | Node.js, Express, TypeScript, Prisma, PostgreSQL | 4000 |
| portal-web | `code/v2/web` | React, TypeScript, Vite, MUI | 5173 |

portal-api is organised by feature, with routes, services and repositories. portal-web is organised by role area plus a public verification area, with one API client and shared screen states. See `components-2.md`, `component-methods-2.md`, `services-2.md` and `component-dependency-2.md`.

## Key Decisions

| Topic | Decision |
|---|---|
| Sessions | Server-side, stored in PostgreSQL through Prisma. The cookie `mlp_session` holds a random token; only its hash is stored. |
| Cookie | HTTP-only, SameSite=Lax, Secure in production, 8-hour lifetime |
| Request forgery | State-changing requests must carry an `Origin` matching `WEB_ORIGIN` |
| Passwords | bcrypt salted hashes, at least 8 characters |
| Emails | Stored in lower case with a unique constraint |
| Database | Prisma schema and migrations. **Version 2 needs no schema change.** |
| UI | MUI with a custom theme |
| Removal | Courses, lessons and quizzes are soft-deleted, so records survive |
| **Certificate ID** (new) | The existing certificate number (`MLP-YYYY-XXXXXXXX`), not the internal record id used by the PDF download |
| **Lookup limit** (new) | Counted per client address, held in the API's memory. It resets when the API restarts and is not shared between several API instances. The limit and period are set in Functional Design. |
| **Client address** (new) | Taken from the connection. `TRUST_PROXY_HOPS` tells the API how many reverse proxies to trust when hosted behind them. |
| **Printed address** (new) | The verification page address from `VERIFICATION_URL`, without the certificate number |
| **Caching** (new) | Lookup responses are sent with `Cache-Control: no-store` |

## Configuration

| Variable | Unit | Local default |
|---|---|---|
| `DATABASE_URL` | api | set in `.env` (example provided) |
| `PORT` | api | `4000` |
| `WEB_ORIGIN` | api | `http://localhost:5173` |
| `VERIFICATION_URL` (new) | api | `http://localhost:5173/verify`; required in production |
| `TRUST_PROXY_HOPS` (new) | api | `0` |
| `API_PROXY_TARGET` | web | `http://localhost:4000` |

`VERIFICATION_URL` must point to the web app's `/verify` page.

In local development, requests reach the API through the Vite proxy, so all local visitors share one lookup limit. In hosting, `TRUST_PROXY_HOPS` must match the real proxy chain: too low and visitors share one limit, too high and a visitor can fake their address. This is set in Release.

## Endpoint Contract

All paths are literal. Bodies are JSON unless stated. IDs are strings and dates are ISO 8601 strings.

### Errors
`{ "error": { "code": string, "message": string, "fields"?: { [name]: string } } }`

| Status | Codes |
|---|---|
| 400 | `VALIDATION_ERROR` |
| 401 | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` (same message for wrong email, wrong password or deactivated) |
| 403 | `FORBIDDEN` (role or origin), `NOT_ENROLLED` |
| 404 | `NOT_FOUND` (also used for another instructor's course) |
| 409 | `EMAIL_TAKEN`, `NO_LESSONS`, `QUIZ_CHANGED`, `CANNOT_DEACTIVATE_SELF` |
| 429 | `RATE_LIMITED` (new), with a `Retry-After` header in seconds |
| 500 | `INTERNAL_ERROR` |

### Certificate Verification (new)

| Method and path | Role | Request | Success |
|---|---|---|---|
| `GET /api/verify/:certificateNumber` | Public | - | 200 `{ certificate: VerifiedCertificate }` |

- `404 NOT_FOUND` with the message "Certificate not found." for an unknown or badly formed number.
- `429 RATE_LIMITED` when over the lookup limit, with no certificate details.
- A session cookie, if present, is ignored.

### Accounts

| Method and path | Role | Request | Success |
|---|---|---|---|
| `GET /api/health` | Public | - | 200 `{ status: "ok" }` |
| `POST /api/auth/register` | Public | `{ name, email, password }` | 201 `{ user }` and cookie |
| `POST /api/auth/login` | Public | `{ email, password }` | 200 `{ user }` and cookie |
| `POST /api/auth/logout` | Any | - | 204 |
| `GET /api/auth/me` | Any | - | 200 `{ user }` |

### User Administration

| Method and path | Role | Request | Success |
|---|---|---|---|
| `GET /api/admin/users` | Admin | - | 200 `{ users }` |
| `POST /api/admin/users` | Admin | `{ name, email, role, password }` | 201 `{ user }` |
| `PATCH /api/admin/users/:userId` | Admin | `{ name?, email? }` | 200 `{ user }` |
| `POST /api/admin/users/:userId/deactivate` | Admin | - | 200 `{ user }` |

### Course Management
"Owner" is the instructor who created the course.

| Method and path | Role | Request | Success |
|---|---|---|---|
| `GET /api/manage/courses` | Instructor (own), Admin (all) | - | 200 `{ courses: ManagedCourseSummary[] }` |
| `POST /api/manage/courses` | Instructor | `{ title, description }` | 201 `{ course: ManagedCourse }` |
| `GET /api/manage/courses/:courseId` | Owner, Admin | - | 200 `{ course: ManagedCourse }` |
| `PATCH /api/manage/courses/:courseId` | Owner, Admin | `{ title?, description? }` | 200 `{ course }` |
| `POST /api/manage/courses/:courseId/publish` | Owner | - | 200 `{ course }` |
| `POST /api/manage/courses/:courseId/unpublish` | Owner, Admin | - | 200 `{ course }` |
| `DELETE /api/manage/courses/:courseId` | Admin | - | 204 |
| `POST /api/manage/courses/:courseId/lessons` | Owner, Admin | `LessonInput` | 201 `{ lesson }` |
| `PATCH /api/manage/courses/:courseId/lessons/:lessonId` | Owner, Admin | `LessonInput` | 200 `{ lesson }` |
| `DELETE /api/manage/courses/:courseId/lessons/:lessonId` | Owner, Admin | - | 204 |
| `PUT /api/manage/courses/:courseId/lesson-order` | Owner, Admin | `{ lessonIds }` | 200 `{ lessons }` |
| `POST /api/manage/courses/:courseId/quizzes` | Owner, Admin | `QuizInput` | 201 `{ quiz: ManagedQuiz }` |
| `PUT /api/manage/courses/:courseId/quizzes/:quizId` | Owner, Admin | `QuizInput` | 200 `{ quiz }` |
| `DELETE /api/manage/courses/:courseId/quizzes/:quizId` | Owner, Admin | - | 204 |
| `GET /api/manage/courses/:courseId/progress` | Owner | - | 200 `CourseProgressReport` |

### Learning and Certificates

| Method and path | Role | Request | Success |
|---|---|---|---|
| `GET /api/catalog` | Learner | - | 200 `{ courses: CatalogCourse[] }` |
| `GET /api/courses/:courseId` | Learner | - | 200 `{ course: CourseDetail }` |
| `POST /api/courses/:courseId/enrollment` | Learner | - | 201 new, 200 existing: `{ enrollment }` |
| `GET /api/me/courses` | Learner | - | 200 `{ courses: MyCourse[] }` |
| `GET /api/courses/:courseId/learn` | Enrolled | - | 200 `{ course: LearnView }` |
| `PUT /api/courses/:courseId/lessons/:lessonId/completion` | Enrolled | - | 200 `CompletionResponse` |
| `GET /api/courses/:courseId/quizzes/:quizId` | Enrolled | - | 200 `{ quiz: LearnerQuiz }` |
| `POST /api/courses/:courseId/quizzes/:quizId/attempts` | Enrolled | `{ answers: Answer[] }` | 201 `AttemptResponse` |
| `GET /api/me/certificates` | Learner | - | 200 `{ certificates: Certificate[] }` |
| `GET /api/certificates/:certificateId/pdf` | Certificate owner | - | 200 `application/pdf` |

`GET /api/courses/:courseId` returns 404 for an unpublished course unless the learner is enrolled.

### Data Types

```ts
type Role = 'LEARNER' | 'INSTRUCTOR' | 'ADMIN';
interface User { id: string; name: string; email: string; role: Role; active: boolean }

interface LessonInput { title: string; content: string; videoUrl: string | null }
interface Lesson extends LessonInput { id: string; position: number }

interface QuizInput {
  title: string;
  passMark: number; // 1-100, default 70
  questions: { text: string; options: { text: string; isCorrect: boolean }[] }[];
}
interface ManagedQuiz {
  id: string; title: string; passMark: number;
  questions: { id: string; text: string; options: { id: string; text: string; isCorrect: boolean }[] }[];
}
interface LearnerQuiz {
  id: string; title: string; passMark: number;
  questions: { id: string; text: string; options: { id: string; text: string }[] }[];
}

interface ManagedCourseSummary {
  id: string; title: string; instructorName: string; published: boolean;
  lessonCount: number; quizCount: number;
}
interface ManagedCourse {
  id: string; title: string; description: string; instructorName: string; published: boolean;
  lessons: Lesson[]; quizzes: ManagedQuiz[];
}

interface CatalogCourse {
  id: string; title: string; description: string; instructorName: string;
  lessonCount: number; quizCount: number; enrolled: boolean;
}
interface CourseDetail extends CatalogCourse {
  lessons: { id: string; title: string }[];
  quizzes: { id: string; title: string }[];
}
interface Enrollment { courseId: string; enrolledAt: string }

interface Progress {
  completedLessons: number; totalLessons: number;
  passedQuizzes: number; totalQuizzes: number;
  percent: number; // lesson progress, 0-100
  completed: boolean; // certificate earned
}
interface MyCourse { id: string; title: string; instructorName: string; progress: Progress }
interface LearnView {
  id: string; title: string;
  lessons: (Lesson & { completed: boolean })[];
  quizzes: { id: string; title: string; passMark: number; passed: boolean; bestScore: number | null }[];
  progress: Progress;
  certificateId: string | null;
}

interface Answer { questionId: string; optionId: string }
interface Certificate {
  id: string; number: string; courseId: string; courseTitle: string;
  learnerName: string; completedAt: string;
}
// New in version 2. Exactly these four fields, never more.
interface VerifiedCertificate {
  number: string; learnerName: string; courseTitle: string; completedAt: string;
}
interface CompletionResponse { progress: Progress; certificate: Certificate | null }
interface AttemptResponse {
  result: { scorePercent: number; passed: boolean; hasPassed: boolean };
  progress: Progress;
  certificate: Certificate | null;
}

interface CourseProgressReport {
  courseId: string; courseTitle: string;
  learners: {
    learnerId: string; name: string; email: string; progress: Progress;
    quizzes: { quizId: string; title: string; bestScore: number | null; passed: boolean }[];
  }[];
}
```

## Story Coverage

| Story | portal-api | portal-web |
|---|---|---|
| US-01 | Accounts | Auth |
| US-02 | Accounts, Access Control | Auth, App Shell |
| US-03, US-04 | Learning | Learner Area |
| US-05 | Quizzes | Learner Area |
| US-06 | Certificates | Learner Area |
| US-07, US-09 | Courses | Instructor Area |
| US-08 | Quizzes | Instructor Area |
| US-10 | Reporting | Instructor Area |
| US-11, US-12 | Users | Administrator Area |
| US-13 | Courses | Administrator Area |
| US-14 | Verification | Verification Area, Auth (sign-in link) |
| US-15 | Verification | Verification Area, App Shell (routing) |
| US-16 | Lookup Limiter | Verification Area |
