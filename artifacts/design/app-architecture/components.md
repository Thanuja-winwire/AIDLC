# Components: Meridian Learning Portal

## portal-api (`code/api`)

Each feature module has routes (HTTP and input validation), a service (rules) and a repository (Prisma data access).

| Component | Responsibility | Interface | Stories |
|---|---|---|---|
| Platform | App setup, configuration, database client, error handling, health check | `/api/health` | All |
| Access Control | Session loading, signed-in, role and ownership checks, request origin check | Middleware and policy functions | US-02 |
| Accounts | Registration, sign-in, sign-out, sessions, password hashing | `/api/auth/*` | US-01, US-02 |
| Users | User list, staff account creation, edits, deactivation, first administrator script | `/api/admin/users/*` | US-11, US-12 |
| Courses | Courses, lessons, ordering, publishing, removal | `/api/manage/courses/*` | US-07, US-09, US-13 |
| Quizzes | Quiz authoring, learner quiz view, grading, attempts | `/api/manage/.../quizzes`, `/api/courses/.../quizzes` | US-05, US-08 |
| Learning | Catalog, enrollment, lesson completion, progress | `/api/catalog`, `/api/courses/*`, `/api/me/courses` | US-03, US-04 |
| Certificates | Eligibility, issuing, PDF generation and download | `/api/me/certificates`, `/api/certificates/*` | US-06 |
| Reporting | Learner progress per course for the owning instructor | `/api/manage/courses/:courseId/progress` | US-10 |

## portal-web (`code/web`)

Organised by role area. It holds no business rules that the API does not also enforce.

| Component | Responsibility | Pages | Stories |
|---|---|---|---|
| App Shell | MUI theme, responsive layout, role-based navigation, routing | Not found | US-02 |
| API Client | Single typed HTTP client, error mapping, handling of expired sessions | None | All |
| Auth | Current user, route guards | `/login`, `/register` | US-01, US-02 |
| Shared UI | Loading, empty and error states, confirmation dialog, form feedback, progress bar | None | All |
| Learner Area | Catalog, enrollment, lessons, quizzes, certificates | `/catalog`, `/courses/:courseId`, `/my-courses`, `/courses/:courseId/learn`, `/courses/:courseId/quizzes/:quizId`, `/certificates` | US-03 to US-06 |
| Instructor Area | Course, lesson and quiz authoring, publishing, learner progress | `/teach`, `/teach/courses/:courseId`, `/teach/courses/:courseId/progress` | US-07 to US-10 |
| Administrator Area | User management and course oversight | `/admin/users`, `/admin/courses`, `/admin/courses/:courseId` | US-11 to US-13 |

The course editor is one component used by both the Instructor and Administrator areas. The actions shown depend on the role.

**Home page by role**: Learner `/my-courses`, Instructor `/teach`, Administrator `/admin/users`.
