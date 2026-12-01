# Unit of Work Plan

Decision: single unit. The execution plan and specs already fix one codebase (React SPA + FastAPI) with tightly coupled entities (projects, proposals, contracts, milestones, deliverables, messages, payments), one team, one deployment. No decomposition questions are needed: there is no ambiguity about boundaries.

## Steps
- [x] Generate `unit-of-work.md` with the unit definition and code organization
- [x] Generate `unit-of-work-dependency.md` (no inter-unit dependencies)
- [x] Generate `unit-of-work-story-map.md` (US-1 to US-15)
- [x] Validate boundaries: one deployable, modules inside it
- [x] Confirm all 15 stories are assigned
