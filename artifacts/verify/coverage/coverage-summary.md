# Coverage Summary (Version 1)

Backend only (`pytest --cov=app`): **95.9% line coverage** (1059 of 1104 statements; 45 missing).

| Area | Coverage |
|---|---|
| Routers (admin, auth, contracts, dashboard, deliverables, messages, milestones, payments, projects, proposals) | 100% each |
| `routers/deps.py` | 89% (missing 19, 20, 23) |
| `core/database.py` | 75% (`get_db` not run directly, tests override it) |
| `core/errors.py` | 94% (generic HTTP exception handler, lines 48-49) |
| `core/security.py` | 90% (wrong-password branch, lines 17-18) |
| `schemas/api.py` | 97% |
| `services/milestone_service.py` | 89% (lines 29, 55, 58, 62, 71, 75) |
| `services/project_service.py` | 91% |
| `services/proposal_service.py` | 92% |
| Other services | 94-100% |

Frontend coverage: **none**, because there are no frontend tests.

Raw reports: `coverage/backend/coverage.xml`, `coverage/backend/coverage.json`, `coverage/backend/html/`.
