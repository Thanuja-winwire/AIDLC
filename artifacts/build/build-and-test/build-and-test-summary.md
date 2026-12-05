# Build and Test Summary

Instructions only; nothing was executed in the Build phase. Execution happens in Verify.

## Build
- Backend: pip install, `python -m compileall app`
- Frontend: `npm install`, `npm run build`
- Status: not yet run

## Tests (not yet run)
- Unit: backend `pytest` (5 suites), frontend `npm test`
- Integration: auth first, then full lifecycle, admin, and frontend-to-backend path check
- Performance: optional smoke check
- Contract/Security/E2E: covered by the integration scenarios (role access, non-party 404, suspended login)

## Start together
Backend on 8000, frontend on 5173 with `/api` proxied to 8000.

## Known gaps
No rendered-screenshot check of the UI was possible.

## Next
Proceed to VERIFY.
