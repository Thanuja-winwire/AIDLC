# Build and Test Summary

Nothing has been run in Build. These are the instructions, and Verify executes them.

## Units
- **backend-api**: FastAPI and SQLite in `code/backend`. Build check: `python -m compileall app`. Tests: `pytest`.
- **frontend-web**: React, Vite, TypeScript and Tailwind in `code/frontend`. Build: `npm run build`. Tests: `npm test`.

## Test Plan
| Type | Where | Status |
|---|---|---|
| Unit (backend) | pytest, 5 files | Not run (Verify) |
| Unit (frontend) | vitest | Not run (Verify) |
| Integration | integration-test-instructions.md | Not run (Verify) |
| Performance | optional | Not run |

## Whole-app start
Backend on port 8000. Frontend on port 5173, with `/api` proxied to the backend. The backend CORS allows port 5173. The seeded admin is `admin` / `admin12345`.

## Next Steps
Proceed to the VERIFY phase to run the build, tests and runtime checks in CI.
