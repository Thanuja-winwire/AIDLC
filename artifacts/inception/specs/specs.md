# CRM Application — Specification

**Workflow type**: Simple | **Project type**: Greenfield

## 1. Intent
Build a CRM web application to manage customers, leads, sales pipelines, follow-up reminders, customer interactions and sales performance reports, with Admin and Sales Executive roles.

## 2. Technology Decisions (from approved answers)
- Backend: Python (FastAPI)
- Frontend: React
- Reminders: in-app notifications and dashboard only (no email)
- Data access: Sales Executives see only their own leads/customers; Admin sees everything

## 3. Roles
| Role | Capabilities |
|---|---|
| Admin | Manage users (create, edit, deactivate, assign role); view and manage all customers, leads, interactions, reminders; configure pipeline stages; view all reports |
| Sales Executive | Manage own customers and leads; move own leads through pipeline; log interactions; manage own reminders; view own performance report |

## 4. Functional Requirements
### FR-1 Authentication and Authorization
- Login/logout with email and password; token-based sessions.
- Role-based access control enforced on the backend. Executives only access records they own; Admin accesses all.

### FR-2 Customer Management
- Create, view, edit, search and list customers (name, company, email, phone, address, notes, owner).
- Admin may reassign a customer's owner.

### FR-3 Lead Management
- Create, view, edit, search and filter leads (name, contact info, source, estimated value, status, owner, optional linked customer).
- Convert a lead to a customer.
- Admin may reassign lead owner.

### FR-4 Sales Pipeline
- Configurable ordered stages (default: New, Contacted, Qualified, Proposal, Negotiation, Won, Lost). Admin manages stages.
- Kanban board view of leads by stage with stage change (drag or action); stage history is recorded.
- Pipeline totals (count and value per stage).

### FR-5 Follow-up Reminders
- Create reminders linked to a lead or customer with due date/time and note.
- Mark complete, reschedule, delete.
- In-app notifications: dashboard shows due today and overdue reminders; notification indicator for due items.

### FR-6 Customer Interactions
- Log interactions (call, email, meeting, note) against a customer or lead with date, summary and author.
- Chronological timeline per customer/lead.

### FR-7 Sales Performance Reports
- Metrics: leads created, leads won/lost, conversion rate, pipeline value, won revenue, interactions logged, overdue reminders.
- Filter by date range; Executive sees own, Admin sees all and per-executive breakdown.
- Tabular and chart display; CSV export.

### FR-8 User Administration (Admin)
- Create, edit, deactivate users; assign Admin or Sales Executive role.

### FR-9 Dashboard
- Role-aware summary: pipeline snapshot, today's/overdue reminders, recent interactions, key metrics.

## 5. Non-Functional Requirements
- Security: hashed passwords, JWT auth, server-side authorization on every endpoint, input validation.
- Performance: list endpoints paginated; typical responses under 500 ms for normal data volumes.
- Usability: responsive, professionally styled UI with designed empty/loading/error states.
- Data: relational database (SQLite for development, PostgreSQL-ready via ORM).
- Quality: automated backend tests for auth, access control and core flows; REST API with OpenAPI docs.
- Out of scope: email/SMS notifications, third-party integrations, multi-tenancy.

## 6. Assumptions
- Single organization deployment.
- An initial Admin user is seeded on first run.
- Currency is a single configurable default.
