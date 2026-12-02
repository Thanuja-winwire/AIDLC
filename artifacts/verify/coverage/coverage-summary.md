# Coverage Summary (Version 1)

## Backend (coverage.py)

Statements: 1042 of 1139 covered = **91.5%**.

Lowest-covered modules:

| Module | Coverage |
|---|---|
| `services/vehicle_service.py` | 67% (`update` only 7%) |
| `services/inventory_service.py` | 80% (`delete_slot` 0%) |
| `security.py` | 82% |
| `main.py` | 82% (`lifespan`, `init_db`, `health` not exercised) |
| `routers/users.py` | 84% (`list_users` 0%) |

All other backend modules are 88% or higher.

## Frontend (vitest, v8)

The frontend coverage files were produced in CI under `coverage/frontend/`, but I did not read the percentages, so none are reported here. Only `lib/format.ts` has tests.

## Combined (SonarQube)

40.3% overall, which includes the largely untested frontend pages.
