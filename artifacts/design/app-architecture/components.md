# Components — crm-app

Style: backend modules each have a FastAPI router + service layer; SQLAlchemy models are used directly in services (no repository layer). Frontend uses feature folders.

## Backend components
| Component | Purpose / Responsibilities | Interface |
|---|---|---|
| core | Settings, DB engine/session, JWT + password hashing, auth dependencies (`get_current_user`, `require_admin`), ownership helper | Python deps used by all routers |
| auth_users | Login, current user, user administration (FR-1, FR-8) | `/api/auth/*`, `/api/users/*` |
| customers | Customer CRUD/search, owner reassignment (FR-2) | `/api/customers/*` |
| leads | Lead CRUD/search/filter, convert to customer, owner reassignment (FR-3) | `/api/leads/*` |
| pipeline | Stage configuration, Kanban board, stage moves, stage history, totals (FR-4) | `/api/pipeline/*` |
| reminders | Reminder CRUD, complete/reschedule, due/overdue queries, notification count (FR-5) | `/api/reminders/*`, `/api/notifications/count` |
| interactions | Log interactions, timeline per customer/lead (FR-6) | `/api/interactions/*` |
| reports | Metrics, per-executive breakdown, CSV export (FR-7) | `/api/reports/*` |
| dashboard | Role-aware summary aggregation (FR-9) | `/api/dashboard` |
| seed | Seeds default admin and default pipeline stages on first run | startup hook |

## Frontend components (feature folders)
| Component | Responsibilities |
|---|---|
| app shell | Router, layout (sidebar, header), protected routes, notification bell (polls count), QueryClient |
| api client | Axios/fetch wrapper adding JWT, error normalization |
| auth | Login page, auth context, role guard |
| dashboard | Summary cards, due/overdue reminders, recent interactions, pipeline snapshot |
| customers | List/search, detail with timeline, form |
| leads | List/filter, detail, form, convert action |
| pipeline | Kanban board with drag/action stage move, totals, stage admin (Admin) |
| reminders | List, create/edit, complete/reschedule |
| interactions | Timeline component, log-interaction form (reused in customer/lead detail) |
| reports | Filters, metrics table, charts, CSV export button |
| users | Admin user management |
| ui | Shared Tailwind components: Button, Card, Modal, Table, Badge, EmptyState, Spinner, ErrorState |
