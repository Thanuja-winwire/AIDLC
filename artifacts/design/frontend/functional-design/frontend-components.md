# Frontend Components — Frontend

## Styling approach
Tailwind CSS utility classes only, with no second UI library. Shared pieces live in `components/ui`. Icons come from lucide-react.
- Palette: a primary indigo accent, a slate neutral scale, and semantic emerald (success), amber (warning), rose (error) and sky (info).
- Type scale: page title `text-2xl font-semibold`, section `text-lg font-semibold`, body `text-sm`/`text-base`, secondary `text-slate-500`.
- Spacing: a 4/8 px rhythm, cards with `rounded-xl border shadow-sm`, a page container of max-w-6xl with generous padding.
- Responsive: a mobile-first grid that collapses to one column, and a nav that collapses into a menu on small screens.
- Buttons: Primary (filled), Secondary (outlined) and Danger (destructive), with visible hover, focus-ring and disabled states.
- Every data view has a designed loading skeleton or spinner, an empty state with an icon and copy, and an error state with a Retry button.

## Component hierarchy
```
main.jsx -> QueryClientProvider -> BrowserRouter -> AuthProvider -> App
App (route table)
  Public: Login, Register
  RequireRole(role) -> Layout (top nav, role-aware links, user menu, Outlet)
    learner:    Catalog, CourseDetail, MyCourses, LessonView, Quiz, Certificates
    instructor: InstructorCourses, CourseEditor, AssessmentEditor, Roster
    admin:      AdminDashboard, AdminUsers, AdminCourses
```

## Shared UI (`components/ui`)
Button (variant, loading, disabled), Card, Input (label, error), Select, Badge (tone), Spinner, EmptyState (icon, title, text, action), ErrorState (message, onRetry), ConfirmDialog (title, message, onConfirm, onCancel, danger), Modal, ProgressBar (percent), Toast.

## Core and infrastructure
| Component | Props / state | Behaviour |
|---|---|---|
| AuthContext | state: user, token, loading; actions: login, register, logout | Restores the session, exposes the role |
| RequireRole | roles | Guards routes, redirects per FE-R1 and FE-R2 |
| api/client.js | none | fetch wrapper that adds the Bearer token, parses `{detail}` into ApiError, handles 401 (FE-R3), and a blob helper for the PDF |
| api/endpoints.js | none | One function per API endpoint |
| Layout | none | Nav links by role, a sign-out control, a toast host |

## Pages
| Page | State | API used |
|---|---|---|
| Login | email, password, error, "session expired" notice | POST /auth/login |
| Register | form fields, role select with an admin caution | POST /auth/register, then login |
| Catalog | q (debounced) | GET /courses |
| CourseDetail | confirm unenroll | GET /courses/{id}, POST /enrollments, DELETE /enrollments/{id} |
| MyCourses | none | GET /enrollments/me |
| LessonView | current lesson id (URL query) | GET /learn/courses/{id}, POST /lessons/{id}/complete |
| Quiz | answers map, result | GET /courses/{id}/quiz, POST attempts, GET attempts/summary |
| Certificates | none | GET /certificates/me, GET /certificates/{id}/pdf |
| InstructorCourses | new-course dialog, delete confirm | GET/POST /instructor/courses, DELETE, POST publish |
| CourseEditor | details form, lesson form, local order | GET/PUT /instructor/courses/{id}, lesson endpoints, order endpoint |
| AssessmentEditor | AssessmentDraft, dirty flag, validation errors | GET/PUT assessment (404 means start empty) |
| Roster | none | GET roster |
| AdminDashboard | none | GET /admin/totals |
| AdminUsers | q, role filter, create dialog | GET/POST /admin/users, PATCH /admin/users/{id} |
| AdminCourses | edit dialog, delete confirm | GET /admin/courses, PATCH, DELETE |

## Interaction details
- LessonView layout: a left list (lesson title with a check icon when done) and a main panel with title, whitespace-preserved text, an optional "Open link" button, then Previous / Mark complete / Next. The progress bar sits at the top.
- Quiz: question cards numbered from 1 with radio options. A sticky submit bar shows "n of m answered". The result panel after submit has a green or rose treatment.
- AssessmentEditor: question cards with a remove icon, option rows with a correct radio and a remove icon, "Add option" and "Add question" buttons, a pass mark input, and a Save button in a sticky footer.
- CourseEditor lesson rows have chevron-up and chevron-down buttons, and Edit and Delete icon buttons.
- Tests (Vitest + Testing Library) cover: route guards and the role landing page, the 401 redirect, quiz submit enablement, the lesson Mark complete flow, and the assessment editor validation.
