# US-5: Study lessons and track progress — code generation plan
**Goal**: Enrolled learners read lessons, mark them complete and see per-course progress on a My courses dashboard · **Already in place**: nothing yet from the main for this story (US-1 is not merged; its auth, models and app foundation are created here at the code map's paths where needed and merged with US-1's versions).

## Steps
1. Backend foundation this story needs: config, database, security/deps (current user), errors, ORM models (users, courses, lessons, enrollments, lesson_progress), app entry, requirements.txt, test conftest.
2. Backend progress API in the `enrollment` feature folder: `GET /api/enrollments/me`, `GET /api/learn/courses/{id}`, `POST /api/lessons/{lesson_id}/complete`. Enrolled-only checks (403), percent = completed / total lessons (rounded), idempotent completion. Plus the tagged tests.
3. Frontend foundation (only what the pages need): package manifest, Vite/Tailwind config, entry, routes, API client and endpoints, auth context, layout, `ProgressBar` and basic UI pieces.
4. Frontend pages `MyCourses` (dashboard with progress bars, empty/loading/error states) and `LessonView` (read lessons, mark complete, live percentage), with vitest tests.
5. README with `## Setup`, `## Run`, `## Test`.

## Tests
`backend/tests/test_learning_api.py` → US5-AC1, US5-AC2 (API: percent and dashboard update; non-enrolled gets 403 for lessons and completion) · `frontend/tests/MyCourses.test.jsx`, `frontend/tests/LessonView.test.jsx` → US5-AC1, US5-AC2 (UI shows updated percent after completing; not-enrolled message) · other frontend files covered by `frontend/tests/foundation.test.jsx`. Each test is named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/enrollment/router.py` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/backend/app/enrollment/service.py` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/backend/app/enrollment/schemas.py` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/backend/app/enrollment/__init__.py` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/backend/tests/test_learning_api.py` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/frontend/src/pages/learner/MyCourses.jsx` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/frontend/src/pages/learner/LessonView.jsx` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/frontend/src/components/ui/ProgressBar.jsx` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/frontend/tests/MyCourses.test.jsx` | US-5: Study lessons and track progress (FR-L4, FR-L5) |
| `code/frontend/tests/LessonView.test.jsx` | US-5: Study lessons and track progress (FR-L4, FR-L5) |

Shared/foundation files (not linked to a story, normal approval): `code/backend/requirements.txt`, `code/backend/app/__init__.py`, `app/main.py`, `app/models.py`, `app/core/{__init__,config,database,security,deps,errors}.py`, `backend/tests/conftest.py`, `frontend/package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/{main.jsx,App.jsx,index.css}`, `src/api/{client,endpoints}.js`, `src/auth/{AuthContext,RequireRole}.jsx`, `src/components/Layout.jsx`, `src/components/ui/{Button,Card,Badge,Spinner,EmptyState,ErrorState}.jsx`, `frontend/tests/foundation.test.jsx`, `README.md`, `.gitignore`.

## Questions
None. Note: US-1 isn't merged yet, so shared files (models, auth deps, app entry) are created here per the code map and merged with US-1's versions. Enrollment itself (`POST/DELETE /enrollments`) belongs to US-4 and is not built here; tests create enrollments directly in the database.
