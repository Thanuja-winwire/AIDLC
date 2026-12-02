# Build and Test Summary

Instructions only. Nothing has been executed in Build. Verify runs everything.

## Build
- **Tools**: pip and Python 3.11+ (backend); npm and Vite (frontend)
- **Status**: not yet run
- **Artifacts**: `code/frontend/dist/` after `npm run build`

## Tests (to be executed in Verify)
- **Backend unit and API tests**: `cd code/backend && pytest --cov=app`
- **Frontend tests**: `cd code/frontend && npm test`
- **Integration**: start both services and exercise login, users, customers, leads, pipeline, conversion, reminders, interactions and reports (see the integration instructions)
- **Performance**: indicative load check (see the performance instructions)
- **Security, contract and e2e**: not generated separately. Access control is covered by the backend API tests, and the frontend-to-backend path check is in the integration instructions.

## Local wiring
Frontend on 5173 proxies `/api` to the backend on 8000. CORS allows the frontend origin. No manual reconciliation is needed.

## Status
- **Ready for Verification**: Yes

## Next steps
Run Verify: install, compile and build, then all test suites and coverage.
