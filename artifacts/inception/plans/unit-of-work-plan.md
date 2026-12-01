# Unit of Work Plan

**Decision**: Single unit (modular monolith). The approved specification fixes one React web client and one FastAPI backend on PostgreSQL, built by one team. Splitting into services would add cost without benefit, so no decomposition questions apply.

## Decomposition Decisions
- **Story grouping**: all 13 stories belong to one unit, `food-rescue-platform`.
- **Dependencies**: no inter-unit dependencies. Modules communicate in-process.
- **Team alignment**: a single team owns the whole unit.
- **Deployment**: one backend deployable plus one static frontend.
- **Code organization (greenfield)**: `code/backend/` (FastAPI) and `code/frontend/` (React), with logical modules inside the backend.

## Steps
- [x] Generate `inception/units/unit-of-work.md` with the unit definition, modules and code organization
- [x] Generate `inception/units/unit-of-work-dependency.md` with the dependency matrix
- [x] Generate `inception/units/unit-of-work-story-map.md` mapping stories to the unit
- [x] Validate unit boundaries and dependencies
- [x] Ensure all stories (US-1 to US-13) are assigned
