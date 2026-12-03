# Unit of Work Plan

Decomposition follows the approved execution plan (2 units) and specs (FastAPI backend, React frontend, SQLite/PostgreSQL). No open ambiguities remain, so no additional questions are needed for the Simple workflow.

## Decisions
- Grouping: by deployable tier. Backend API (all business logic and data) and Frontend web app (all role-based screens).
- Dependencies: Frontend depends on Backend REST API (JWT-authenticated). Backend is built first.
- Team alignment: single team, sequential build.
- Code organization (greenfield multi-unit): `code/backend/` and `code/frontend/`.

## Steps
- [x] Define units and responsibilities in `unit-of-work.md`
- [x] Document code organization strategy
- [x] Generate dependency matrix in `unit-of-work-dependency.md`
- [x] Map all 19 stories to units in `unit-of-work-story-map.md`
- [x] Validate boundaries; every story assigned to at least one unit
