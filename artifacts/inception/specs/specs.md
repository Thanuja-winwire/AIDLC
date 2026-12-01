# Specification: Freelancer–Client Marketplace Platform

Workflow type: Simple. Version 1.

## 1. Intent
A web platform where Clients publish projects and requirements, Freelancers submit proposals, and accepted proposals become contracts with milestones, deliverables, messaging and manually recorded payments. Admin oversees the platform.

## 2. Technology Decisions (from Q&A)
- Frontend: React (SPA), consistent modern styling.
- Backend: Python FastAPI REST API.
- Database: SQLite for development, PostgreSQL-compatible via ORM (SQLAlchemy).
- Auth: email/password, JWT, role-based access control (RBAC).
- Currency: USD only. No email notifications. No real-time chat. No file uploads. No payment gateway.

## 3. Roles
| Role | Capabilities |
|---|---|
| Client | Self-signup; create/edit/publish/close projects with requirements; review proposals; accept/reject proposals (creates contract); define milestones; accept/reject deliverables; record payments; message on contracts |
| Freelancer | Self-signup; browse published projects; submit/withdraw proposals; view contracts; submit deliverables; message on contracts; view payments |
| Admin | Manage users (list, suspend/reactivate); view all projects, proposals, contracts, milestones, payments; no self-signup (seeded account) |

## 4. Functional Requirements
- FR-1 Auth: register (Freelancer or Client), login, current-user endpoint; suspended users cannot log in.
- FR-2 Projects: Client creates a project (title, description, budget, deadline, status draft/published/closed/in_progress/completed) with a list of requirements (text items). Publishing makes it visible to Freelancers.
- FR-3 Proposals: Freelancer submits one proposal per project (cover letter, bid amount, estimated duration). Statuses: pending, accepted, rejected, withdrawn. Client accepting one proposal creates a contract and rejects the others.
- FR-4 Contracts: created from an accepted proposal; fields: project, client, freelancer, agreed amount, status (active, completed, cancelled). Either party can view; Client can mark complete/cancel.
- FR-5 Milestones: Client defines milestones on a contract (title, description, amount, due date, status pending/in_progress/completed). Sum of milestone amounts must not exceed the contract amount.
- FR-6 Deliverables: Freelancer submits deliverables per milestone (title, link and/or notes). Statuses: submitted, accepted, rejected (with client feedback). Accepting marks the milestone completed.
- FR-7 Messages: per-contract text message thread visible to the two parties and Admin (read-only for Admin); ordered by time.
- FR-8 Payments: record-only. Client (or Admin) logs a payment against a milestone (amount, date, method note, status pending/paid/failed). Freelancer can view. Total paid is shown against the contract amount.
- FR-9 Admin: list/suspend/reactivate users; view all projects, contracts, payments.
- FR-10 Dashboards: role-specific home lists (my projects / open projects and my proposals / platform overview).

## 5. Non-Functional Requirements
- Security: bcrypt password hashing, JWT with expiry, server-side RBAC and ownership checks on every endpoint, input validation.
- Usability: responsive, polished UI with loading, empty and error states.
- Reliability: consistent validation errors with proper HTTP status codes.
- Maintainability: layered backend (routers, services, models), automated tests for core flows.
- Scale: small (single instance); no special performance targets.

## 6. Out of Scope
Payment gateway/escrow, real-time chat, file uploads, email/push notifications, multi-currency, reviews/ratings, dispute resolution.

## 7. Assumptions
- A default Admin account is seeded via configuration.
- One proposal per freelancer per project; one contract per project.
- Contract amount defaults to the accepted proposal's bid amount.
