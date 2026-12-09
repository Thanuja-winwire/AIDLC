# US-3: Browse and view courses — code generation plan
**Goal**: Learners can search the published catalog and open a course detail page (description, lessons, assessment info) · **Already in place**: nothing yet (empty `code/`); foundation is created here at the code-map paths as shared, unlinked files.

## Steps
1. Backend foundation — config, database, security (JWT decode only needed here), deps (`get_current_user`), errors, ORM models, app factory with `/api` routers, `requirements.txt`
2. Backend courses feature — `GET /api/courses?q=` (published only, title/description search) and `GET /api/courses/{id}` per the code map; schemas, service, router; tests
3. Frontend foundation — Vite/Tailwind/Vitest config, entry, routes, API client + endpoints (`listCourses`, `getCourse`), UI kit (Card, Input, Badge, Button, Spinner, EmptyState, ErrorState), role-aware Layout shell
4. Frontend pages — `Catalog.jsx` (search, loading/empty/error states) and `CourseDetail.jsx` (description, lesson list, assessment info; no enroll button — that is US-4); tests
5. README (`## Setup`, `## Run`, `## Test`), `.gitignore`, backend/frontend READMEs

## Tests
`code/backend/tests/test_courses_api.py` → US3-AC1, US3-AC2 (API: published-only, search, detail shape) · `code/frontend/tests/Catalog.test.jsx` → US3-AC1 (search/filter results), US3-AC2 (designed empty state) · `code/frontend/tests/CourseDetail.test.jsx` → US3-AC2 (description, lessons, assessment info). Each test named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/courses/__init__.py` | US-3: Browse and view courses |
| `code/backend/app/courses/router.py` | US-3: Browse and view courses |
| `code/backend/app/courses/service.py` | US-3: Browse and view courses |
| `code/backend/app/courses/schemas.py` | US-3: Browse and view courses |
| `code/backend/tests/test_courses_api.py` | US-3: Browse and view courses |
| `code/frontend/src/pages/learner/Catalog.jsx` | US-3: Browse and view courses |
| `code/frontend/src/pages/learner/CourseDetail.jsx` | US-3: Browse and view courses |
| `code/frontend/tests/Catalog.test.jsx` | US-3: Browse and view courses |
| `code/frontend/tests/CourseDetail.test.jsx` | US-3: Browse and view courses |

Shared/foundation files (created once, not linked to a story): `backend/requirements.txt`, `backend/app/{__init__,main,models}.py`, `backend/app/core/{__init__,config,database,security,deps,errors}.py`, `backend/tests/conftest.py`, `frontend/{package.json,vite.config.js,tailwind.config.js,postcss.config.js,index.html}`, `frontend/src/{main.jsx,App.jsx,index.css}`, `frontend/src/api/{client,endpoints}.js`, `frontend/src/components/{Layout.jsx,ui/*.jsx}`, `README.md`, `backend/README.md`, `frontend/README.md`, `.gitignore`.

## Questions
- `deps.get_current_user` (needed to protect `/courses`) validates the JWT and loads the user; login/register endpoints and the login page belong to US-1 and are not built here. Tests mint tokens directly. Is that OK?
- The catalog and detail routes in `App.jsx` will be reachable without a login screen until US-1 merges (the client just redirects to `/login` on 401). Fine?
