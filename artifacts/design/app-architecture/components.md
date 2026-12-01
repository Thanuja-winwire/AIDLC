# Components: marketplace-platform

Layering (plan Q1-Q4): Routers -> Services -> SQLAlchemy models (no repository layer). Role checks via reusable FastAPI dependencies; ownership checks inside services. Errors use a `{detail, code}` envelope. Frontend: React Router + thin API client + hooks + auth context.

## Backend (`code/backend/app`)

| Component | Purpose | Responsibilities |
|---|---|---|
| core | Cross-cutting infrastructure | Settings, DB session, security (bcrypt, JWT), error classes and `{detail, code}` handlers, admin seeding |
| auth | FR-1 | Register (Client/Freelancer), login, current user, `get_current_user` and `require_role` dependencies, suspended-user block |
| users-admin | FR-9 | Admin list users, suspend/reactivate, admin views of all entities |
| projects | FR-2 | Project CRUD, requirement items, publish/close, browse published projects |
| proposals | FR-3 | Submit (one per freelancer per project), withdraw, list, accept (creates contract, rejects others) / reject |
| contracts | FR-4 | Contract read access for parties/Admin, complete/cancel by Client |
| milestones | FR-5 | Milestone CRUD under a contract, sum-vs-contract-amount check |
| deliverables | FR-6 | Freelancer submit, Client accept/reject with feedback, milestone completion on accept |
| messages | FR-7 | Per-contract thread, post by parties, read-only for Admin |
| payments | FR-8 | Record payment against milestone, list, totals vs contract amount |
| dashboard | FR-10 | Role-specific home summaries |

Each backend module consists of: `router.py` (HTTP, validation via Pydantic schemas), `service.py` (business rules, ownership), `schemas.py`, and its SQLAlchemy model in `models`.

## Frontend (`code/frontend/src`)

| Component | Responsibilities |
|---|---|
| api client | Thin fetch/axios wrapper: base URL `/api`, token header, error envelope parsing, 401 handling |
| auth context | Holds user/token, login/logout/register, route guards by role |
| routing/layout | React Router routes, role-aware navigation shell, responsive layout |
| pages | Login/Register; Client: dashboard, projects, project detail with proposals; Freelancer: browse, project detail, my proposals; shared: contract detail (milestones, deliverables, messages, payments); Admin: users, overview |
| ui kit | Buttons, cards, badges, forms, loading/empty/error states, toasts |
| hooks | `useFetch`-style data hooks per resource |

## Interfaces
Backend exposes REST under `/api` (JSON, JWT Bearer). Frontend consumes only this API.
