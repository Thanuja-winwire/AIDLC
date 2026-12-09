# US-8: Manage courses and lessons — code generation plan
**Goal**: Instructors can create, edit, publish and delete their own courses and add, edit and reorder lessons · **Already in place**: sign-in/auth dependencies (`require_role`), the `Course`/`Lesson` models, app factory and the frontend shell (login, Layout, client.js). US-2 is not merged yet, so role checks rely on the existing `require_role("instructor")`.

## Steps
1. Backend: `instructor` feature folder (schemas, service with ownership checks, router) and register it in `main.py`.
2. Backend tests: tagged tests for US8-AC1 and US8-AC2 (incl. another instructor getting 403).
3. Frontend: endpoint functions, "My courses" page, course editor page (lessons add/edit/delete/reorder), routes in `App.jsx`.
4. Frontend tests and README touch-up (Setup/Run/Test stay accurate).

## API (per the code map)
`GET/POST /api/instructor/courses`, `GET/PUT/DELETE /api/instructor/courses/{id}`, `POST .../publish`, `POST .../lessons`, `PUT/DELETE /api/instructor/lessons/{id}`, `PUT .../lessons/order`. Not built here: assessment and roster endpoints (US-9, US-10).

## Tests
`backend/tests/test_instructor_api.py` → US8-AC1, US8-AC2 · `frontend/tests/instructor-courses.test.jsx` → US8-AC1, US8-AC2 (each test named with its tag)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/instructor/__init__.py` | US-8: Manage courses and lessons |
| `code/backend/app/instructor/schemas.py` | US-8: Manage courses and lessons |
| `code/backend/app/instructor/service.py` | US-8: Manage courses and lessons |
| `code/backend/app/instructor/router.py` | US-8: Manage courses and lessons |
| `code/backend/tests/test_instructor_api.py` | US-8: Manage courses and lessons |
| `code/frontend/src/pages/instructor/InstructorCourses.jsx` | US-8: Manage courses and lessons |
| `code/frontend/src/pages/instructor/CourseEditor.jsx` | US-8: Manage courses and lessons |
| `code/frontend/tests/instructor-courses.test.jsx` | US-8: Manage courses and lessons |

Shared, unlinked edits: `code/backend/app/main.py` (register router), `code/frontend/src/App.jsx` (two routes), `code/frontend/src/api/endpoints.js` (create if missing), `code/README.md` (only if commands change).

## Questions
None
