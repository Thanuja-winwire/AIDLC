# Application Design Plan — crm-app

Scope: CRM described in `specs.md` (FR-1 to FR-9), single unit `crm-app` (FastAPI backend + React frontend).

## Plan Checklist
- [x] Generate components.md
- [x] Generate component-methods.md
- [x] Generate services.md
- [x] Generate component-dependency.md
- [x] Generate code-map.md
- [x] Generate app-architecture.md (consolidated)
- [x] Validate design completeness and consistency

## Decisions (answered)
1. Backend layering: per-module router + service, models used directly in services.
2. Frontend: feature folders, React Router, TanStack Query, Tailwind CSS.
3. Stage history written by pipeline service on each move; due/overdue computed on query; frontend polls notification-count endpoint.
