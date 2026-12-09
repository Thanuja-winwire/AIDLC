# Application Architecture — Meridian Learning Portal

Consolidates `components.md`, `component-methods.md`, `services.md`, `component-dependency.md`. Exact files, tables and endpoints are in `code-map.md`.

## Decisions (from the approved plan)
| Topic | Decision |
|---|---|
| Backend layering | Router → service → ORM models; thin routers |
| Backend layout | By feature: auth, courses, enrollment, assessments, certificates, instructor, admin, plus core |
| Frontend | React + React Router + small fetch client + React Query |
| Styling | Tailwind CSS with a shared `components/ui` set |
| Auth | JWT bearer token in localStorage; role checked by backend dependency on every endpoint |
| Certificate PDF | ReportLab |
| Certificate issuance | Automatic and idempotent inside the lesson-complete or passing-attempt call |

## System view
```
+-------------------+   /api (JSON, Bearer JWT)   +---------------------------+
| React SPA (Vite)  | --------------------------> | FastAPI                   |
| pages, ui, auth,  | <-------------------------- | routers -> services       |
| React Query, api  |                             | -> SQLAlchemy -> SQLite   |
+-------------------+                             +---------------------------+
```

## Story coverage
| Story | Backend | Frontend |
|---|---|---|
| US-01 | auth, core.security | Login, Register, AuthContext |
| US-02 | core.deps.require_role | RequireRole, Layout nav |
| US-03 | courses | Catalog, CourseDetail |
| US-04 | enrollment | CourseDetail actions, MyCourses |
| US-05 | enrollment | MyCourses, LessonView |
| US-06 | assessments | Quiz |
| US-07 | certificates | Certificates, quiz/lesson completion banner |
| US-08 | courses | InstructorCourses, CourseEditor |
| US-09 | assessments | AssessmentEditor |
| US-10 | instructor | Roster |
| US-11 | admin | AdminDashboard, AdminUsers, AdminCourses |

## Known risks
- Open self-selection of the Administrator role (accepted in the specification).
- localStorage token storage is exposed to XSS (accepted for a simple build).
