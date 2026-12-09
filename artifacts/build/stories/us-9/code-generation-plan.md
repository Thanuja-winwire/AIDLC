# US-9: Author assessments — code generation plan
**Goal**: Instructors build one multiple-choice assessment per course (questions, options, one correct answer each, pass mark default 70%) · **Already in place**: auth and `require_role`, app factory, and the `Course`, `Assessment`, `Question`, `Option` models already on the main. US-5, US-6, US-7 and US-8 are not merged yet, so this story builds independently from the main and creates what it needs.

## Steps
1. Backend: `assessments` feature folder — schemas (validation: ≥2 options, exactly one correct, pass mark 0–100 default 70), service (owner-only get / replace-all save), router for `GET` and `PUT /api/instructor/courses/{id}/assessment`; register it in `main.py`.
2. Backend tests: tagged tests for US9-AC1 and US9-AC2 (plus 403 for another instructor, 404 when none).
3. Frontend: endpoint functions, `AssessmentEditor` page (add/remove questions and options, mark the correct one, set pass mark) and its route in `App.jsx`.
4. Frontend tests, and README check (Setup/Run/Test stay accurate).

## API (per the code map)
`GET /api/instructor/courses/{id}/assessment` → `{id,title,pass_mark,questions:[{id,text,options:[{id,text,is_correct}]}]}` or 404 · `PUT` same path, body `{title,pass_mark,questions:[{text,options:[{text,is_correct}]}]}` → 200 assessment. Not built here: learner quiz/attempts (US-6), roster (US-10), course/lesson endpoints (US-8).

## Tests
`backend/tests/test_assessments_api.py` → US9-AC1, US9-AC2 · `frontend/tests/assessment-editor.test.jsx` → US9-AC1, US9-AC2 (each test named with its tag)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/assessments/__init__.py` | US-9: Author assessments |
| `code/backend/app/assessments/schemas.py` | US-9: Author assessments |
| `code/backend/app/assessments/service.py` | US-9: Author assessments |
| `code/backend/app/assessments/router.py` | US-9: Author assessments |
| `code/backend/tests/test_assessments_api.py` | US-9: Author assessments |
| `code/frontend/src/pages/instructor/AssessmentEditor.jsx` | US-9: Author assessments |
| `code/frontend/tests/assessment-editor.test.jsx` | US-9: Author assessments |

Shared, unlinked edits: `code/backend/app/main.py` (register router), `code/frontend/src/App.jsx` (one route, `/instructor/courses/:id/assessment`), `code/frontend/src/api/endpoints.js` (create if missing, add assessment functions), `code/README.md` (only if commands change).

## Questions
The "Assessment" link from the course editor belongs to US-8's `CourseEditor.jsx`; I won't touch it. Until US-8 adds it, the editor is reached at `/instructor/courses/:id/assessment`. Tell me if you want me to add that link (needs US-8 owner's approval).
