# Unit of Work

## Decision
Single unit: **crm-app** (one repository, backend and frontend developed and run together).

## Unit: crm-app
**Purpose**: Deliver the complete CRM described in `specs.md`.

### Code organization
```
code/
  backend/     FastAPI app, SQLAlchemy models, tests
  frontend/    React app
```

### Backend modules (one per domain)
| Module | Responsibility |
|---|---|
| auth/users | Login, JWT, roles, user administration, seed Admin |
| customers | Customer CRUD, search, owner reassignment |
| leads | Lead CRUD, search/filter, convert to customer |
| pipeline | Stages, Kanban moves, stage history, totals |
| reminders | Reminder CRUD, complete/reschedule, due/overdue queries |
| interactions | Interaction logging, timeline |
| reports | Metrics, date filters, per-executive breakdown, CSV export |

### Frontend areas
Login, Dashboard, Customers, Leads, Pipeline board, Reminders and notifications, Interactions timeline, Reports, User administration.

### Cross-cutting
Role-based access control (owner-scoped for Executives), pagination, input validation, OpenAPI docs, automated tests.
