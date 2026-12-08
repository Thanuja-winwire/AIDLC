# Build and Test Summary

Instructions only. Nothing was executed in this phase. Verify runs them.

## Application layout
| Folder | Branch | Stories |
|---|---|---|
| `code/aidlc/` | `ba` | US-01, US-02, US-03, US-04, US-08, US-09 |
| `code/aidlc-test/` | `front` | US-05, US-06, US-07, US-10 |

Stack: FastAPI, SQLAlchemy and SQLite backend; React 18, Vite, Tailwind and React Query frontend. The dev proxy maps `/api` to port 8000.

## Test inventory
- Backend pytest: 7 files in `code/aidlc`, 4 files in `code/aidlc-test`
- Frontend vitest: about 21 test files in `code/aidlc`, 11 in `code/aidlc-test`
- Integration: the auth-first flow, then a read and a write per model, then frontend path-to-route matching
- Performance: k6 smoke and stress on read endpoints

## Points for Verify
1. The two branches are not integrated. Each is verified separately, and the integrated branch is checked in Final Verification.
2. `code/aidlc-test` assumes auth endpoints that only `code/aidlc` provides.
3. Run `npm run build` and `compileall` before runtime checks.

## Documents
- build-instructions.md
- unit-test-instructions.md
- integration-test-instructions.md
- performance-test-instructions.md

Status: ready for Final Verification.
