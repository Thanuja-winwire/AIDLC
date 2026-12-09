# US-4: Enroll and unenroll — code generation plan
**Goal**: Enrollment records per learner and course, with enroll, unenroll and a My courses list · **Already in place**: nothing yet (empty code tree; foundation is created here at the code-map paths)

## Steps
1. [ ] Backend foundation (shared, only if missing): `requirements.txt`, `core/` (config, database, security, deps, errors), `main.py`, `models.py` with the `enrollments` table (plus users and courses tables it links to)
2. [ ] Backend enrollment feature: `POST /api/enrollments` (201, 409 on duplicate, 404 on unknown or unpublished course), `DELETE /api/enrollments/{course_id}` (204, 404 if not enrolled), `GET /api/enrollments/me` (list of the learner's courses), learner-only; register router in `main.py`
3. [ ] Backend tests for enroll, duplicate, unenroll, list and access rules
4. [ ] Frontend foundation (shared, only if missing): `package.json` (vitest), Vite/Tailwind config, `index.html`, `main.jsx`, `App.jsx`, `index.css`, `api/client.js`, `api/endpoints.js`, auth state, `components/ui` pieces this story uses (Button, Card, Badge, Spinner, EmptyState, ErrorState, ConfirmDialog), `Layout.jsx`
5. [ ] Frontend: `MyCourses` page (list, empty state, Unenroll with confirmation dialog) and a reusable `EnrollButton` (Enroll / Enrolled state, handles the duplicate error)
6. [ ] Frontend tests, `.gitignore`, and README `## Setup` / `## Run` / `## Test`

## Tests
`backend/tests/test_enrollment_api.py` → US4-AC1 (enroll, appears in My courses, duplicate rejected), US4-AC2 (unenroll removes it) · `frontend/tests/MyCourses.test.jsx` → US4-AC2 (confirmation before removal) · `frontend/tests/EnrollButton.test.jsx` → US4-AC1 (enrolls once, duplicate blocked); each test named with its tag

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/enrollment/__init__.py` | US-4: Enroll and unenroll |
| `code/backend/app/enrollment/router.py` | US-4: Enroll and unenroll |
| `code/backend/app/enrollment/service.py` | US-4: Enroll and unenroll |
| `code/backend/app/enrollment/schemas.py` | US-4: Enroll and unenroll |
| `code/backend/tests/test_enrollment_api.py` | US-4: Enroll and unenroll |
| `code/frontend/src/pages/learner/MyCourses.jsx` | US-4: Enroll and unenroll |
| `code/frontend/src/components/EnrollButton.jsx` | US-4: Enroll and unenroll |
| `code/frontend/tests/MyCourses.test.jsx` | US-4: Enroll and unenroll |
| `code/frontend/tests/EnrollButton.test.jsx` | US-4: Enroll and unenroll |

Shared foundation files (unlinked, normal approval): `backend/requirements.txt`, `backend/app/__init__.py`, `backend/app/main.py`, `backend/app/models.py`, `backend/app/core/*`, `backend/tests/conftest.py`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/index.css`, `frontend/src/api/*`, `frontend/src/auth/*`, `frontend/src/components/ui/*`, `frontend/src/components/Layout.jsx`, `.gitignore`, `README.md`.

## Questions
- Course Detail (`CourseDetail.jsx`) belongs to US-3. I'll build the Enroll button as a reusable `EnrollButton` and not edit that page; US-3 can place it. OK?
- Progress, assessment status and certificate fields in `GET /enrollments/me` belong to US-5/6/7: I'll return `course_id`, `title`, and placeholder values (`percent_complete` 0, `completed_lessons` 0, `total_lessons` from lessons, `assessment_status` "none", `certificate_id` null) until those stories extend it. OK?
