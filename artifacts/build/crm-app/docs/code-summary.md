# Code Summary — crm-app

Features FR-1 to FR-9 implemented in a single unit under `code/`.

## Backend (`code/backend`)
- FastAPI app (`app/main.py`), SQLAlchemy models, Pydantic schemas, JWT auth, role guards and owner-scope helper.
- Services and routers per module: auth/users, customers, leads, pipeline, reminders, interactions, reports, dashboard.
- Seed: default admin and default pipeline stages.
- Tests: one API test file per module plus access control (`tests/`).

## Frontend (`code/frontend`)
- Vite + React + Tailwind; API client with JWT and 401 handling.
- Pages: login, dashboard, customers, leads, pipeline board, stage admin, reminders, notification bell, timeline, reports, users.
- UI tests: `tests/ui.test.jsx`.

## Docs and repo files
- `code/README.md` (setup, run, test), `code/.gitignore`.

## Notes
- No commands were run in Build; install, compile, boot and flow checks are done in Verify.
- The visual self-check (rendered screenshot) was not performed; no rendering capability was used in this stage.
- `ReminderList.jsx` was added beyond the original plan (71 files total).
