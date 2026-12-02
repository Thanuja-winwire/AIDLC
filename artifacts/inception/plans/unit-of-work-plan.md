# Unit of Work Plan

Decomposition was settled in the approved execution plan (2 units, Simple workflow, single repo), so no open questions remain.

## Decisions
- Units: `backend-api` (FastAPI + SQLite) and `frontend-web` (React)
- Deployment model: two processes in one repository (`code/backend`, `code/frontend`), frontend calls backend over REST
- Build order: backend first, then frontend (frontend contracts verified against real backend routes)

## Steps
- [x] Define units and responsibilities in `unit-of-work.md`
- [x] Document code organization strategy (greenfield)
- [x] Generate `unit-of-work-dependency.md`
- [x] Generate `unit-of-work-story-map.md`
- [x] Validate boundaries and dependencies
- [x] Ensure all 17 stories are assigned to units
