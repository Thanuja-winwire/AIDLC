# Integration Test Instructions

## Scope
Unit tests mock the boundaries; these checks exercise the running system. Run them per folder. Cross-branch integration (merging `lms-backend` and `lms-frontend` into one product) is the team's job and is checked in Final Verification.

## Setup
```bash
cd <F>/backend && uvicorn app.main:app --port 8000 &
cd <F>/frontend && npm run dev &      # 5173, proxies /api -> 8000
```

## Scenarios

### A. `code/aidlc` (auth, enrollment, learning, instructor, assessments)
1. `GET http://localhost:5173/api/health` returns `{"status":"ok"}` (proves the proxy).
2. Primary flow first: `POST /api/auth/register` (learner), then login; keep the token. Exact paths: read `app/auth/router.py`.
3. Read + write per entity: list courses and enroll (enrollment router); open a lesson and mark progress; as an instructor create a course, add a lesson, create an assessment (instructor/assessments routers).
4. Expected: 2xx, correct role enforcement (a learner calling an instructor route gets 403), no 500s.
5. Frontend literal-path check: every path in `frontend/src/api/endpoints.js` must match a registered route in the backend routers.

### B. `code/aidlc-test` (courses, assessments, certificates, instructor, admin)
1. `GET http://localhost:5173/api/health`. If 404, the proxy `rewrite` in `vite.config.js` strips `/api` while the backend mounts under `/api`; remove the rewrite.
2. Login: this folder has no auth router (US-01 lives in `code/aidlc`). Use the test token helper in `backend/tests/conftest.py` to mint tokens for learner, instructor and admin.
3. Read + write: course list/unit read and admin course create (courses/admin); learner quiz fetch and attempt submit, attempt summary (assessments); certificate listing and PDF download (`/api/certificates/me`, `/api/certificates/{id}/pdf`); instructor roster; admin user role change.
4. Frontend literal-path check: compare paths in `src/api/endpoints.js`, `admin.js`, `instructor.js` with routes registered in the matching routers.

## Cleanup
Stop uvicorn and vite; delete the local SQLite file created by the run.
