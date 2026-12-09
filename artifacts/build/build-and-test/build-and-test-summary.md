# Build and Test Summary

Instructions only: nothing was executed in this stage. Final Verification runs them.

## Code state
| Folder | Branch | Stories | Backend tests | Frontend tests |
|---|---|---|---|---|
| `code/aidlc/` | `lms-backend` | US-09, US-01, US-05, US-04, US-08 | 6 files | 8 files |
| `code/aidlc-test/` | `lms-frontend` | US-03, US-02, US-07, US-10, US-06, US-11 | 12 files | 7 files |

## Instruction files
- `build-instructions.md`: install, compile gate, start both halves together
- `unit-test-instructions.md`: pytest and vitest per folder with coverage
- `integration-test-instructions.md`: real login/read/write flows and frontend-to-backend path checks
- `performance-test-instructions.md`: light load targets

## Things for Verify to check
1. `code/aidlc-test/frontend/vite.config.js` proxy rewrite strips `/api`, but the backend mounts routes under `/api`: likely 404 in dev.
2. The branches are not integrated: different JWT libraries and settings names; auth exists only in `code/aidlc`, while certificates, admin and quiz UIs exist only in `code/aidlc-test`.
3. Stray files: none found in either folder.

## Status
- Build / tests: not run here
- Ready for Final Verification: Yes
