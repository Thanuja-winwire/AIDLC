# Frontend Components — crm-app

## Styling Approach
Tailwind CSS with a small custom token set in `tailwind.config.js`: indigo primary accent, slate neutrals, semantic green/amber/red/sky. Inter-style system font stack with a clear type scale. Icons from lucide-react. Charts use recharts. Shared primitives live in `components/ui.jsx`. Filled primary buttons, outlined secondary, red for destructive. All pages have designed loading (skeleton/spinner), empty (illustration-style icon and copy with a call to action) and error states. Layout is responsive: a sidebar collapses to a top menu on small screens.

## Hierarchy
```
main.jsx -> QueryClientProvider -> Router -> AuthProvider -> App
App
  LoginPage                       (public)
  ProtectedRoute -> Layout        (sidebar, topbar, NotificationBell, user menu)
    DashboardPage
    CustomersPage -> CustomerForm (modal)
    CustomerDetailPage -> Timeline, InteractionForm, reminders list, ReminderForm, leads list
    LeadsPage -> LeadForm (modal)
    LeadDetailPage -> Timeline, InteractionForm, ReminderForm, stage history, Convert button
    PipelinePage (Kanban board) ; StageAdmin (admin, modal)
    RemindersPage -> ReminderForm
    ReportsPage
    UsersPage (admin only)
```

## State
- Server state: TanStack Query, keys such as `['customers', params]`, `['lead', id]`, `['board']`, `['notifications']`. Mutations invalidate related keys.
- Auth state: AuthContext (user, login, logout); token in localStorage `crm_token`. A 401 from the API clears the token and redirects to login.
- Local UI state: modal open, filters, pagination, form fields.

## Components
| Component | Props | Behaviour and API |
|---|---|---|
| AuthContext | children | `POST /api/auth/login`, `GET /api/auth/me`; exposes user, role, login, logout |
| LoginPage | - | Email/password form; inline error on 401 |
| Layout | children | Navigation filtered by role (Users and Stage admin shown to admin only); hosts NotificationBell |
| NotificationBell | - | `GET /api/notifications/count` every 60 s; badge shows count, red when overdue; links to Reminders |
| DashboardPage | - | `GET /api/dashboard`; metric cards, pipeline bar chart, due/overdue list, recent interactions |
| CustomersPage | - | `GET /api/customers` with q and page; table, search, New button |
| CustomerForm | customer?, onClose | Create via `POST`, edit via `PATCH /api/customers/{id}`; admin sees owner selector (`PATCH .../owner`) |
| CustomerDetailPage | - | `GET /api/customers/{id}`; tabs: Timeline, Reminders, Leads |
| LeadsPage | - | `GET /api/leads` with q, status, stage_id, source filters |
| LeadForm | lead?, onClose | `POST /api/leads`, `PATCH /api/leads/{id}`; stage select from `GET /api/pipeline/stages`; admin owner selector |
| LeadDetailPage | - | `GET /api/leads/{id}`, history `GET /api/pipeline/leads/{id}/history`; Convert button calls `POST /api/leads/{id}/convert` (hidden when converted); stage dropdown calls move |
| PipelinePage | - | `GET /api/pipeline/board`; columns with count and value; drag-and-drop (HTML5) or a menu to `POST /api/pipeline/leads/{id}/move`; optimistic update with rollback on error |
| StageAdmin | onClose | Stage CRUD via `/api/pipeline/stages`; shows 409 message when in use |
| RemindersPage | - | `GET /api/reminders` with tabs All/Today/Overdue/Upcoming; complete, reschedule, delete |
| ReminderForm | reminder?, target {customer_id or lead_id}, onClose | `POST` / `PATCH /api/reminders/{id}`; datetime-local input |
| Timeline | customer_id or lead_id | `GET /api/interactions`; icon per type; delete for author/admin |
| InteractionForm | target, onDone | `POST /api/interactions`; type select, summary, datetime |
| ReportsPage | - | `GET /api/reports/summary`, `/breakdown` (admin); date range, executive selector (admin), metric cards, bar chart, table, CSV button using `/api/reports/export` with the auth header |
| UsersPage | - | `GET/POST /api/users`, `PATCH /api/users/{id}`; create/edit modal, deactivate toggle (disabled for self) |
| ui.jsx | - | Button, Card, Modal, Table, Badge, EmptyState, Spinner, ErrorState |

## Form Validation (client side, mirrors backend)
- Required: customer, lead, user name; reminder title and due date; interaction summary.
- Email format; password >= 8 characters; estimated_value >= 0 number.
- Submit disabled while pending; server `detail` message shown in the form.
- Report date_from must not be after date_to.

## User Flows
1. Login -> Dashboard; 401 anywhere returns to Login.
2. Create lead -> appears in Pipeline "New" column -> drag to next stage -> history updated.
3. Lead detail -> log interaction -> timeline refreshes; add reminder -> bell count updates.
4. Lead moved to Won -> badge shows Won; Convert -> customer created and link shown.
5. Admin: Users page, Stage admin, Reports with per-executive breakdown.
