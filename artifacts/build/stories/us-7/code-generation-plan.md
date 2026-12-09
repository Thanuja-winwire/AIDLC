# US-7: Earn and download certificates — code generation plan
**Goal**: Auto-issued certificate with unique ID and PDF download · **Already in place**: nothing yet (only a README on the main; US-1 and US-2 are not merged, so this story creates the foundation it needs at the code-map paths and the merge brings overlapping files together)

## Steps
1. Backend foundation (shared, unlinked): `requirements.txt` (incl. reportlab), `app/main.py`, `core/{config,database,security,deps,errors}.py`, `models.py` (users, courses, lessons, enrollments, lesson_progress, assessments, attempts, certificates incl. `learner_name`, `course_title`, `user_id`, nullable `enrollment_id`), `__init__.py` files, `tests/conftest.py`
2. Certificates backend: `service.py` (idempotent `issue_if_eligible(db, enrollment_id)` — all lessons complete and, if the course has an assessment, a passed attempt; unique `certificate_code`; list and owner/admin lookup), `pdf.py` (ReportLab: learner, course, date, ID), `schemas.py`, `router.py` (`GET /api/certificates/me`, `GET /api/certificates/{id}/pdf`), register router in `main.py`
3. Frontend foundation (shared, unlinked): `package.json` (vitest), vite/tailwind/postcss config, `index.html`, `main.jsx`, `App.jsx`, `index.css`, `api/client.js`, `api/endpoints.js` (certificate calls), `auth/AuthContext.jsx`, `components/Layout.jsx`, `components/ui/{Button,Card,Badge,Spinner,EmptyState,ErrorState}.jsx`
4. Certificates page `pages/learner/Certificates.jsx` (list with empty/loading/error states, PDF download using the bearer token) and tests
5. Update `code/README.md` (`## Setup`, `## Run`, `## Test`) and `backend/README.md`, `frontend/README.md`, `.gitignore`

## Tests
`backend/tests/test_certificates_api.py` → US7-AC1 (issued when lessons done and assessment passed; lessons-only course; not issued when incomplete or failed; idempotent — second call keeps the same code), US7-AC2 (list shows earned certificates only for the owner; PDF is `application/pdf` with learner, course, date and ID; other learner gets 403, admin allowed)
`frontend/tests/certificates.test.jsx` → US7-AC2 (page lists certificates, shows empty state, download triggers the PDF request)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/certificates/__init__.py` | US-07: Earn and download certificates (FR-L7, FR-L8) |
| `code/backend/app/certificates/router.py` | US-07: Earn and download certificates (FR-L7, FR-L8) |
| `code/backend/app/certificates/service.py` | US-07: Earn and download certificates (FR-L7, FR-L8) |
| `code/backend/app/certificates/schemas.py` | US-07: Earn and download certificates (FR-L7, FR-L8) |
| `code/backend/app/certificates/pdf.py` | US-07: Earn and download certificates (FR-L7, FR-L8) |
| `code/backend/tests/test_certificates_api.py` | US-07: Earn and download certificates (FR-L7, FR-L8) |
| `code/frontend/src/pages/learner/Certificates.jsx` | US-07: Earn and download certificates (FR-L7, FR-L8) |
| `code/frontend/tests/certificates.test.jsx` | US-07: Earn and download certificates (FR-L7, FR-L8) |

Shared foundation files (steps 1, 3, 5) are not linked to a story, per the rules.

## Questions
- Issuance is triggered when a lesson is completed (US-5) or an attempt passes (US-6). Those endpoints are not built here; this story exposes `certificates.service.issue_if_eligible` for them to call, and tests it directly. Please confirm that is fine, or that US-5/US-6 will wire the call.
