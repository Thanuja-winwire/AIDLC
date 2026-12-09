# US-6: Take assessments — code generation plan
**Goal**: Learners take a multiple-choice quiz, get an automatic score and pass/fail against the pass mark (default 70%), can retake, and see best and latest scores · **Already in place**: backend foundation, `Assessment`/`Question` models and the courses feature on the main. No `frontend/` yet; US-1 (login) is not merged, so tests mint tokens directly.

## Steps
1. [x] Models (shared, edit `models.py`): add `Attempt` (code-map columns) and `Enrollment` only if missing (US-4 owns the feature; the table is needed to link attempts)
2. [x] Backend assessments feature: `GET /api/courses/{id}/quiz` (enrolled learner, options WITHOUT `is_correct`/correct answer), `POST /api/courses/{id}/attempts` (grades server-side, 201 `{id,score,passed,pass_mark,certificate_id,created_at}`, retakes allowed, `certificate_id` null until US-7), `GET /api/courses/{id}/attempts/summary` (`best_score`, `latest_score`, `attempt_count`, `passed`); register router in `main.py` (add `app.assessments.router` to `ROUTER_MODULES`)
3. [x] Backend tests, tagged to each acceptance criterion
4. [x] Frontend foundation (shared, only if missing): `package.json` (vitest), Vite/Tailwind config, `index.html`, `main.jsx`, `App.jsx`, `index.css`, `api/client.js`, `api/endpoints.js` (quiz, submit, summary), the `components/ui` pieces used (Button, Card, Badge, Spinner, EmptyState, ErrorState)
5. [x] Frontend `Quiz.jsx` page: questions with radio options, submit, result card (score, pass/fail, retake button), best and latest score display; designed loading/empty/error states; frontend tests
6. [x] README `## Setup` / `## Run` / `## Test` kept complete (README is owned by US-2; US-6 adds no change to it)

## Tests
`backend/tests/test_assessments_api.py` → US6-AC1 (score, pass/fail, retake allowed), US6-AC2 (best/latest in summary), US6-AC3 (quiz payload has no correct answer) · `backend/tests/test_assessments_service.py` → service, schemas and router coverage, tagged US6-AC1/AC2/AC3 · `frontend/tests/Quiz.test.jsx` → US6-AC1 (submit shows score and pass/fail, retake), US6-AC2 (best and latest shown), US6-AC3 (no correct-answer hints before submit) · `frontend/tests/App.test.jsx` → US6-AC1/AC3 (App layout, fallback and quiz route). Each test named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/assessments/__init__.py` | US-6: Take assessments |
| `code/backend/app/assessments/router.py` | US-6: Take assessments |
| `code/backend/app/assessments/service.py` | US-6: Take assessments |
| `code/backend/app/assessments/schemas.py` | US-6: Take assessments |
| `code/backend/tests/test_assessments_api.py` | US-6: Take assessments |
| `code/backend/tests/test_assessments_service.py` | US-6: Take assessments |
| `code/frontend/src/pages/learner/Quiz.jsx` | US-6: Take assessments |
| `code/frontend/tests/Quiz.test.jsx` | US-6: Take assessments |
| `code/frontend/tests/App.test.jsx` | US-6: Take assessments |

Shared files (unlinked, normal approval): `backend/app/models.py`, `backend/app/main.py`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/index.html`, `frontend/src/{main.jsx,App.jsx,index.css}`, `frontend/src/api/{client,endpoints}.js`, `frontend/src/components/ui/*`, `.gitignore`, `README.md`.

## Questions
- Not merged yet: US-1 (and US-4's `enrollments` table). I build independently: the quiz requires the learner to be enrolled, so I add `Enrollment` to `models.py` per the code map if missing (the merge combines it with US-4's).
- The main's `Question` model stores `options` as a JSON list of texts and `correct_index` (not the code map's separate `options` table). I'll grade against that existing model, so the quiz returns options as `{id, text}` where `id` is the option's index, and answers are `{"<question_id>": <option_id>}`. OK?
