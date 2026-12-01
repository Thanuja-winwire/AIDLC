# Coverage Summary (backend)

**Overall line coverage: 88.2%** (1164 of 1319 statements; branch coverage not measured). Raw data: `coverage/backend/coverage.json`.

| Module | Coverage |
|---|---|
| models, config, database, seed, fees, audit, services/__init__ | 100% |
| schemas | 99% |
| security | 96% |
| routers/auth | 94% |
| routers/reservations | 96% |
| routers/users | 92% |
| routers/reports | 91% |
| routers/violations | 88% |
| services/reservations | 86% |
| services/parking | 83% |
| main | 82% |
| routers/tariffs | 81% |
| routers/vehicles | 81% |
| routers/audit | 81% |
| routers/parking | 76% |
| routers/areas | 51% |

## Gaps
- `routers/areas`: area update, slot list and slot update are never called by any test.
- `routers/parking`: the active and records listing endpoints and the record payments endpoint are not tested.
- `routers/reports`: the violations report is untested.
- `main`: the lifespan hook, the unhandled-exception handler and `/health` are not exercised.
- The frontend has no tests, so its coverage is 0%.
- SonarCloud reports 70.8% because it also counts frontend code.
