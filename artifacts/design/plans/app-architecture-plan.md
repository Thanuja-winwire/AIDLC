# Application Design Plan — parking-management-app (single unit)

Scope: FastAPI backend (modular monolith) + React SPA, per specs.md and stories.md (US-1..US-20). The stack, auth, fee model and security baseline were already fixed in the approved specification, so no open design questions remain. The decisions below follow directly from it.

## Design decisions
- Style: layered modular monolith (router -> service -> repository/ORM), one module per domain area.
- Auth: JWT bearer, role dependency guards on every router.
- Concurrency: slot state transitions and reservation conflict checks run inside DB transactions (row-level lock on PostgreSQL, unique/overlap check in a transaction on SQLite).
- Frontend: React SPA with role-based route sections and a single API client.

## Steps
- [x] Analyze specs and stories
- [x] Generate components.md
- [x] Generate component-methods.md
- [x] Generate services.md
- [x] Generate component-dependency.md
- [x] Generate app-architecture.md (consolidated)
- [x] Validate completeness: every FR-1..FR-11 and US-1..US-20 maps to a component
