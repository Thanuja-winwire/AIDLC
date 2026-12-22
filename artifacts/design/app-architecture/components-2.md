# Components: Meridian Learning Portal (Version 2)

## portal-api (`code/v2/api`)

Each feature module has routes (HTTP and input validation), a service (rules) and a repository (Prisma data access).

| Component | Responsibility | Interface | Stories |
|---|---|---|---|
| Platform | App setup, configuration (including the verification page address and proxy setting), database client, error handling, health check | `/api/health` | All |
| Access Control | Session loading, signed-in, role and ownership checks, request origin check | Middleware and policy functions | US-02 |
| Accounts | Registration, sign-in, sign-out, sessions, password hashing | `/api/auth/*` | US-01, US-02 |
| Users | User list, staff account creation, edits, deactivation, first administrator script | `/api/admin/users/*` | US-11, US-12 |
| Courses | Courses, lessons, ordering, publishing, removal | `/api/manage/courses/*` | US-07, US-09, US-13 |
| Quizzes | Quiz authoring, learner quiz view, grading, attempts | `/api/manage/.../quizzes`, `/api/courses/.../quizzes` | US-05, US-08 |
| Learning | Catalog, enrollment, lesson completion, progress | `/api/catalog`, `/api/courses/*`, `/api/me/courses` | US-03, US-04 |
| Certificates | Eligibility, issuing, PDF generation and download, printing the verification address | `/api/me/certificates`, `/api/certificates/*` | US-06 |
| **Verification** (new) | Public lookup of a certificate by its exact number, returning four fields only | `/api/verify/:certificateNumber` | US-14, US-15 |
| **Lookup Limiter** (new) | Counts lookups per visitor and refuses those over the limit | Middleware | US-16 |
| Reporting | Learner progress per course for the owning instructor | `/api/manage/courses/:courseId/progress` | US-10 |

Verification has routes and a service; it reads through the Certificates repository and has no repository of its own.

## portal-web (`code/v2/web`)

Organised by role area, plus one public area. It holds no business rules that the API does not also enforce.

| Component | Responsibility | Pages | Stories |
|---|---|---|---|
| App Shell | MUI theme, responsive layout, role-based navigation, routing | Not found | US-02 |
| API Client | Single typed HTTP client, error mapping, handling of expired sessions | None | All |
| Auth | Current user, route guards, sign-in page with the "Verify a certificate" link | `/login`, `/register` | US-01, US-02, US-14 |
| Shared UI | Loading, empty and error states, confirmation dialog, form feedback, progress bar | None | All |
| Learner Area | Catalog, enrollment, lessons, quizzes, certificates | `/catalog`, `/courses/:courseId`, `/my-courses`, `/courses/:courseId/learn`, `/courses/:courseId/quizzes/:quizId`, `/certificates` | US-03 to US-06 |
| Instructor Area | Course, lesson and quiz authoring, publishing, learner progress | `/teach`, `/teach/courses/:courseId`, `/teach/courses/:courseId/progress` | US-07 to US-10 |
| Administrator Area | User management and course oversight | `/admin/users`, `/admin/courses`, `/admin/courses/:courseId` | US-11 to US-13 |
| **Verification Area** (new) | ID entry form and result, with loading, not found, limit reached and retry states | `/verify`, `/verify/:certificateNumber` | US-14 to US-16 |

The course editor is one component used by both the Instructor and Administrator areas. The actions shown depend on the role.

The verification pages sit outside both the signed-in and the guest-only route guards, so visitors and signed-in users can open them. They use a simple public layout without role navigation.

**Home page by role**: Learner `/my-courses`, Instructor `/teach`, Administrator `/admin/users`.
