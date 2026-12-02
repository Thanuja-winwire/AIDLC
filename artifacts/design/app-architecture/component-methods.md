# Component Methods — crm-app

Signatures only; detailed rules are in Functional Design. `user` is the authenticated User; `db` a SQLAlchemy Session. All list methods return `Page[T] {items, total, page, page_size}`.

## core
- `hash_password(plain) -> str`, `verify_password(plain, hashed) -> bool`
- `create_access_token(user_id, role) -> str`, `decode_token(token) -> payload`
- `get_current_user(token, db) -> User`; `require_admin(user) -> User`
- `scope_query(query, model, user) -> query` — restricts to `owner_id == user.id` for executives

## auth_users (service)
- `authenticate(db, email, password) -> TokenResponse`
- `list_users(db, page, page_size) -> Page[User]`
- `create_user(db, data) -> User`; `update_user(db, id, data) -> User`; `set_active(db, id, active) -> User`

## customers (service)
- `list_customers(db, user, q, page, page_size) -> Page[Customer]`
- `get_customer(db, user, id) -> Customer`
- `create_customer(db, user, data) -> Customer`; `update_customer(db, user, id, data) -> Customer`
- `reassign_customer(db, admin, id, owner_id) -> Customer`

## leads (service)
- `list_leads(db, user, q, status, stage_id, source, page, page_size) -> Page[Lead]`
- `get_lead / create_lead / update_lead` (same shape as customers)
- `convert_to_customer(db, user, lead_id) -> Customer`
- `reassign_lead(db, admin, id, owner_id) -> Lead`

## pipeline (service)
- `list_stages(db) -> list[Stage]`; `create_stage / update_stage / reorder_stages / delete_stage` (Admin)
- `get_board(db, user) -> list[{stage, leads, count, total_value}]`
- `move_lead(db, user, lead_id, stage_id) -> Lead` (writes StageHistory)
- `get_lead_history(db, user, lead_id) -> list[StageHistory]`

## reminders (service)
- `list_reminders(db, user, status, due_filter, page, page_size) -> Page[Reminder]`
- `create_reminder / update_reminder / delete_reminder`
- `complete_reminder(db, user, id) -> Reminder`; `reschedule_reminder(db, user, id, due_at) -> Reminder`
- `get_due_summary(db, user) -> {due_today, overdue}`; `notification_count(db, user) -> int`

## interactions (service)
- `log_interaction(db, user, data) -> Interaction`
- `timeline(db, user, customer_id=None, lead_id=None) -> list[Interaction]`
- `update_interaction / delete_interaction`

## reports (service)
- `get_summary(db, user, date_from, date_to, executive_id=None) -> ReportSummary`
- `get_breakdown(db, admin, date_from, date_to) -> list[ExecutiveMetrics]`
- `export_csv(db, user, date_from, date_to) -> str`

## dashboard (service)
- `get_dashboard(db, user) -> DashboardData`

## Frontend hooks (TanStack Query)
`useCustomers`, `useLeads`, `useBoard`, `useMoveLead`, `useReminders`, `useNotificationCount` (polls 30s), `useTimeline`, `useReport`, `useUsers`, `useDashboard`, plus mutation hooks per create/update/delete.
