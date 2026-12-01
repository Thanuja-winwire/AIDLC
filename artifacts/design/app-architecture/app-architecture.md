# Application Architecture: marketplace-platform

Consolidates components.md, component-methods.md, services.md and component-dependency.md. Single unit, one repository: `code/backend` (FastAPI) and `code/frontend` (React).

## Decisions (from approved plan)
| Topic | Decision |
|---|---|
| Backend layering | Routers -> Services -> SQLAlchemy models (no repository layer) |
| Authorization | Reusable `require_role` dependencies; ownership checks inside services |
| Frontend | React Router, thin API client, hooks, React context for auth |
| Errors | `{detail, code}` envelope with proper HTTP status |
| Data | SQLite dev, PostgreSQL-compatible; USD only |

## Component overview
Backend modules: core, auth, users-admin, projects, proposals, contracts, milestones, deliverables, messages, payments, dashboard. Frontend: api client, auth context, routing/layout, pages, ui kit, hooks.

## Structure
```
code/
  backend/app/
    core/ (config, db, security, errors, seed)
    models/ (user, project, proposal, contract, milestone, deliverable, message, payment)
    auth/ users_admin/ projects/ proposals/ contracts/
    milestones/ deliverables/ messages/ payments/ dashboard/
    main.py
  backend/tests/
  frontend/src/ (api, auth, components, pages, hooks, App)
```

## Key flows
- Accept proposal: one transaction creates the contract, rejects other proposals, moves project to in_progress.
- Accept deliverable: marks the milestone completed.
- Payments: record-only against a milestone; contract summary shows total paid vs contract amount.
- Messages: contract-scoped thread; Admin read-only.

## Access model
| Role | Scope |
|---|---|
| Client | Own projects, proposals on them, own contracts and children |
| Freelancer | Published projects, own proposals, own contracts and children |
| Admin | Read all, user moderation, may record payments; cannot post messages |

## Dependencies
Acyclic; see component-dependency.md. Only proposals -> contracts performs a cross-module write.

## Out of scope
Payment gateway, real-time chat, uploads, notifications, multi-currency, ratings, disputes.

Detailed business rules, validation and entity fields follow in Functional Design.
