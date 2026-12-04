# Application Architecture Plan

Scope: single unit "Expense Tracker App" (FastAPI + SQLite backend, React frontend), covering US-1 to US-5.

## Steps
- [x] Generate components.md
- [x] Generate component-methods.md
- [x] Generate services.md
- [x] Generate component-dependency.md
- [x] Generate code-map.md
- [x] Generate app-architecture.md (consolidated)
- [x] Validate design completeness and consistency

## Decisions
1. Backend: routers -> services -> SQLAlchemy models
2. Frontend: React Router + plain hooks and a small fetch client
3. Charts: Recharts
4. Styling: Tailwind CSS
