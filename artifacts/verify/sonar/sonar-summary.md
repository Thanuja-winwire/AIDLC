# SonarQube Summary (Version 1)

Dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-git-test-c51dc110&branch=master

- Analysis time: 2026-12-02T06:29:57+0000. Analysis: SUCCESS. Quality gate: OK.
- Verdict by the issue rule: FAIL (5 HIGH issues).
- Issues: 24 (5 HIGH, 19 MEDIUM), about 2h of effort.
- Coverage 40.3%, duplication 0.0%, 3,231 lines of code.

Report-only: no code was changed for these findings.

## Issues

| # | File | Line | Rule | Severity | Message |
|---|---|---|---|---|---|
| 1 | backend/app/schemas.py | 162 | python:S8396 | HIGH | Optional field needs an explicit default |
| 2 | backend/app/schemas.py | 164 | python:S8396 | HIGH | Optional field needs an explicit default |
| 3 | backend/app/schemas.py | 165 | python:S8396 | HIGH | Optional field needs an explicit default |
| 4 | backend/app/schemas.py | 177 | python:S8396 | HIGH | Optional field needs an explicit default |
| 5 | backend/app/schemas.py | 178 | python:S8396 | HIGH | Optional field needs an explicit default |
| 6 | frontend/src/components/ui.tsx | 23 | typescript:S9383 | MEDIUM | Unhandled promise |
| 7 | frontend/src/components/ui.tsx | 128 | typescript:S6848 | MEDIUM | Interactive handler on non-interactive element |
| 8 | frontend/src/pages/Areas.tsx | 23 | typescript:S9383 | MEDIUM | Unhandled promise |
| 9 | frontend/src/pages/Areas.tsx | 24 | typescript:S9383 | MEDIUM | Unhandled promise |
| 10 | frontend/src/pages/Areas.tsx | 101 | typescript:S9383 | MEDIUM | Unhandled promise |
| 11 | frontend/src/pages/Areas.tsx | 103 | typescript:S9383 | MEDIUM | Unhandled promise |
| 12 | frontend/src/pages/Areas.tsx | 103 | typescript:S9383 | MEDIUM | Unhandled promise |
| 13 | frontend/src/pages/Reservations.tsx | 18 | typescript:S9383 | MEDIUM | Unhandled promise |
| 14 | frontend/src/pages/Reservations.tsx | 58 | typescript:S9383 | MEDIUM | Unhandled promise |
| 15 | frontend/src/pages/Sessions.tsx | 27 | typescript:S9383 | MEDIUM | Unhandled promise |
| 16 | frontend/src/pages/Sessions.tsx | 87 | typescript:S9383 | MEDIUM | Unhandled promise |
| 17 | frontend/src/pages/Sessions.tsx | 88 | typescript:S9383 | MEDIUM | Unhandled promise |
| 18 | frontend/src/pages/Users.tsx | 21 | typescript:S9383 | MEDIUM | Unhandled promise |
| 19 | frontend/src/pages/Users.tsx | 77 | typescript:S9383 | MEDIUM | Unhandled promise |
| 20 | frontend/src/pages/Vehicles.tsx | 25 | typescript:S9383 | MEDIUM | Unhandled promise |
| 21 | frontend/src/pages/Vehicles.tsx | 73 | typescript:S9383 | MEDIUM | Unhandled promise |
| 22 | frontend/src/pages/Violations.tsx | 23 | typescript:S9383 | MEDIUM | Unhandled promise |
| 23 | frontend/src/pages/Violations.tsx | 67 | typescript:S9383 | MEDIUM | Unhandled promise |
| 24 | frontend/src/pages/Violations.tsx | 68 | typescript:S9383 | MEDIUM | Unhandled promise |

## Analysis warnings

- Shallow clone detected during the analysis. Some files will miss SCM information. This will affect features like auto-assignment of issues. Please configure your build to disable shallow clone.
