# Verification Report — Version 1

**Project:** Warranty Service Management Platform (`warranty-service-platform`)
**CI run:** https://github.com/Thanuja-winwire/AIDLC/actions/runs/46575109133 — succeeded (re-run to include SonarQube; the earlier run was 46439672977)
**Code under test:** `code/backend` (Spring Boot 3.3, Java 17) and `code/frontend` (React, Vite)

## Verdict
All executed suites pass (23 of 23). Both build gates (backend compile, frontend Vite build) pass. Backend coverage is reasonable; **frontend coverage is very low (about 5% lines)**. SonarQube scan completed with no blocking issues. Some build-instruction scenarios were not executed (see Not run).

## Results
| Suite | Tests | Passed | Failed |
|---|---|---|---|
| Backend (Surefire, H2) | 13 | 13 | 0 |
| Frontend (Vitest) | 10 | 10 | 0 |

No failures. Details in `test-results-summary.md`.

## Coverage
- Backend (JaCoCo): 77.9% instructions, 79.2% lines.
- Frontend (v8): about 5% lines (SonarQube reports 6.1%).
Details and gaps in `coverage/coverage-summary.md`.

## Story coverage
The backend lifecycle test covers product registration, warranty state, request creation, assignment, scheduling, parts, notes, completion, history and customer isolation. Auth rules and the last-admin rule are tested. No test exercises the frontend pages, so UI behaviour of all 13 stories is unverified by automation.

## Not run
- Docker Compose stack and PostgreSQL: backend tests ran on H2 only, so PostgreSQL-specific behaviour (for example case-insensitive serial uniqueness) was not verified.
- Running both services together and the frontend-to-backend wiring scenarios.
- k6 performance test.
- No rendered screenshots were taken, so the UI baseline was not visually verified.

## SonarQube
Scan completed on the frontend JavaScript (2,483 lines); verdict PASS. 4 MEDIUM issues, none must-fix: two non-native interactive elements (AppShell.jsx:95, ui.jsx:183) and two regexes with super-linear backtracking (RegisterPage.jsx:22, UserManagementPage.jsx:25). Duplication 0.0%. No quality gate is configured. Java is not scanned by this tool. Details in `sonar/sonar-summary.md`.

## Source changes
None. No code was modified in this phase and no tests were added.

## Known issues carried over
- The `unused()` helper in `ServiceRequestService` noted in Build is still present.
- The dashboard and product detail page only read the first 100 requests (paged endpoint).
