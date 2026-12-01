# Component Dependencies: marketplace-platform

## Dependency matrix (row depends on column)

| | core | auth | projects | proposals | contracts | milestones | deliverables | payments | messages |
|---|---|---|---|---|---|---|---|---|---|
| auth | X | | | | | | | | |
| users-admin | X | X | | | | | | | |
| projects | X | X | | | | | | | |
| proposals | X | X | X | | X | | | | |
| contracts | X | X | | | | | | | |
| milestones | X | X | | | X | | | | |
| deliverables | X | X | | | X | X | | | |
| payments | X | X | | | X | X | | | |
| messages | X | X | | | X | | | | |
| dashboard | X | X | X | X | X | X | | X | |

No circular dependencies. proposals -> contracts is the only cross-module write (contract creation on accept). Dependencies are in-process function calls; no network calls between modules.

## Communication patterns
- Frontend -> backend: REST/JSON over `/api`, JWT Bearer header. Dev server proxies `/api` to the backend port.
- Router -> service -> SQLAlchemy session (request-scoped via dependency).
- Errors: services raise `AppError`; global handler returns `{detail, code}`.

## Data flow (text)
```
Browser (React pages)
   -> api client (adds token, parses errors)
   -> FastAPI router (role dependency, schema validation)
   -> service (ownership + business rules)
   -> SQLAlchemy models -> SQLite / PostgreSQL
```

## Frontend dependencies
pages -> hooks -> api client; pages -> auth context; routing -> auth context (guards); pages -> ui kit.
