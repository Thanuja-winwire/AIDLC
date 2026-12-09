# US-10: View learner progress (FR-I4) — code generation plan
**Goal**: An instructor sees a roster of enrolled learners (progress, best score, certificate status) for their own courses only · **Already in place**: auth/RBAC (`require_role`, `get_current_user`), `User`/`Course`/`Lesson`/`Assessment` models, app shell with `/instructor/*` placeholder, `apiFetch` client. US-5, US-6, US-7, US-8 are not merged yet, so their code is not in this view: this story creates what it needs from the main and the code map (the pull request merge brings overlapping files together).

## Steps
1. Backend data: add the `Enrollment`, `LessonProgress`, `Attempt` and `Certificate` models to `models.py` if missing, using the code-map columns (shared file, created once).
2. Backend feature: `app/instructor/` with `GET /api/instructor/courses/{id}/roster` — 404 for a missing course, 403 unless the signed-in instructor owns it. Returns `[{user_id, full_name, email, percent_complete, best_score|null, certificate_issued, enrolled_at}]`.
3. Frontend: `Roster.jsx` page (table with progress bars, best score, certificate badge; loading, empty, error and forbidden states), a `getRoster` call in `endpoints.js`, and the route `/instructor/courses/:id/roster` in `App.jsx`.
4. Tests and README: tagged backend and frontend tests; keep the `## Setup`, `## Run` and `## Test` sections of the README accurate.

## Tests
`backend/tests/test_instructor_api.py` → US10-AC1 (roster fields), US10-AC2 (other instructor 403, learner 403, no token 401) · `frontend/tests/roster.test.jsx` → US10-AC1 (renders learner, percent, best score, certificate status), US10-AC2 (shows a no-access message on 403). Each test is named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/instructor/__init__.py` | US-10: View learner progress (FR-I4) |
| `code/backend/app/instructor/router.py` | US-10: View learner progress (FR-I4) |
| `code/backend/app/instructor/service.py` | US-10: View learner progress (FR-I4) |
| `code/backend/app/instructor/schemas.py` | US-10: View learner progress (FR-I4) |
| `code/backend/tests/test_instructor_api.py` | US-10: View learner progress (FR-I4) |
| `code/frontend/src/pages/instructor/Roster.jsx` | US-10: View learner progress (FR-I4) |
| `code/frontend/tests/roster.test.jsx` | US-10: View learner progress (FR-I4) |

Shared files this story also edits (not linked to a story): `backend/app/models.py`, `frontend/src/api/endpoints.js` (created if missing), `frontend/src/App.jsx`, `README.md`.

## Questions
1. Registering the router needs one change in `backend/app/main.py` (owned by US-1/US-3): add `"app.instructor.router"` to `ROUTER_MODULES`. May I make that one-line edit?
2. The existing `models.py` uses `User.name` and `Course.status` ("draft"/"published"), while the code map says `full_name` and `is_published`. I'll follow what is actually in the code (`name`, `status`) and return it as `full_name` in the API. Is that right?
