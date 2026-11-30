# Test Results Summary — Version 1

CI run: https://github.com/Thanuja-winwire/AIDLC/actions/runs/46439672977 (result: succeeded)

| Suite | Tool | Tests | Passed | Failed | Errors | Skipped |
|---|---|---|---|---|---|---|
| Backend unit + integration (H2) | Maven Surefire | 13 | 13 | 0 | 0 | 0 |
| Frontend unit | Vitest | 10 | 10 | 0 | 0 | 0 |
| **Total** | | **23** | **23** | **0** | **0** | **0** |

## Build gates
- Backend `mvn clean test-compile`: passed
- Frontend `npm run build` (Vite): passed

## Backend detail
- `AuthFlowTest` (6): register/login/me, bad password 401, duplicate email, customer vs admin user listing, protected endpoint needs token, last admin cannot be demoted
- `ServiceLifecycleTest` (2): full lifecycle with parts, notes and history; customer cannot see another customer's product
- `WarrantyServiceTest` (5): expiry clamping, inclusive bounds, days remaining, zero-month warranty

## Frontend detail
- `badges.test.jsx` (4), `format.test.js` (6)

## Not run
- Docker Compose stack, k6 performance test, and the manual frontend-to-backend scenarios in the integration instructions were not executed in CI. The in-process Spring integration tests above cover the backend lifecycle against H2, not PostgreSQL.
