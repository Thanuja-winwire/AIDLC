# Components — Meridian Learning Portal

Style: backend is router → service → ORM models, organized by feature (plan Q1, Q2). Frontend is React + React Router + React Query + Tailwind (Q3, Q4).

## Backend (unit: backend, `code/backend/`)

| Component | Purpose | Responsibilities | Stories |
|---|---|---|---|
| core | Shared infrastructure | Settings, DB engine/session, ORM base, password hashing, JWT encode/decode, auth dependencies (`get_current_user`, `require_role`), error handlers returning `{detail}` | US-01, US-02 |
| models | ORM entities | User, Course, Lesson, Enrollment, LessonProgress, Assessment, Question, Option, Attempt, Certificate | all |
| auth | Registration and sign-in | Register (email, password, role), login returning JWT, current-user lookup, reject inactive accounts | US-01, US-02 |
| courses | Catalog and authoring | Public catalog search, course detail, instructor CRUD, publish/unpublish, lesson CRUD and reorder, ownership checks | US-03, US-08 |
| enrollment | Enroll and progress | Enroll/unenroll, My courses, lesson viewing for enrolled learners, mark lesson complete, progress calculation | US-04, US-05 |
| assessments | Quiz authoring and grading | Instructor assessment upsert with validation, learner quiz view without answers, auto-grading, attempts, best/latest scores | US-06, US-09 |
| certificates | Completion certificates | Idempotent eligibility check and issuance, list certificates, ReportLab PDF rendering | US-07 |
| instructor | Learner roster | Roster per owned course: progress, best score, certificate status | US-10 |
| admin | Platform administration | User search/create/edit/activate/role change, course list/edit/unpublish/delete, platform totals | US-11 |

## Frontend (unit: frontend, `code/frontend/`)

| Component | Purpose | Responsibilities |
|---|---|---|
| api | Fetch client | Base `/api` URL, attaches Bearer token, parses `{detail}` errors, one function per endpoint |
| auth | Session | AuthContext (token + user in localStorage), `RequireRole` route guard, login/register pages |
| layout | Shell | Role-aware navigation, page container, toasts |
| ui | Shared design-system pieces | Button, Card, Input, Badge, Spinner/Skeleton, EmptyState, ErrorState, ConfirmDialog, ProgressBar |
| learner pages | Learner features | Catalog, CourseDetail, MyCourses, LessonView, Quiz, Certificates |
| instructor pages | Authoring | InstructorCourses, CourseEditor (course + lessons), AssessmentEditor, Roster |
| admin pages | Administration | AdminDashboard, AdminUsers, AdminCourses |

## Interfaces
Backend exposes the REST API in `code-map.md`. Frontend depends only on that API. Detailed rules are defined in Functional Design.
