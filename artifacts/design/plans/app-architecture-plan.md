# Application Design Plan

**Scope**: Parking Management System (backend-api + frontend-web), derived from specs.md and stories.md.
**Depth**: Minimal/standard. The stack, roles and rules are already fixed by the approved specification, so no open design questions remain.

## Design Decisions (from approved inputs)
- Layered backend: routers -> services -> SQLAlchemy models.
- Services own business rules and transactions; routers only validate and authorize.
- Role enforcement is a server-side dependency on every router.
- The frontend talks only to the REST API through a single API client.

## Checklist
- [x] Generate components.md
- [x] Generate component-methods.md
- [x] Generate services.md
- [x] Generate component-dependency.md
- [x] Generate app-architecture.md (consolidated)
- [x] Validate completeness against FR-1 to FR-8
