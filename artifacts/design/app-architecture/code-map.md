# Code Map — crm-app

Code root: `code/`.

## Files
```
backend/requirements.txt              # fastapi, uvicorn, sqlalchemy, pydantic-settings, python-jose, passlib[bcrypt], email-validator, pytest, httpx
backend/app/__init__.py
backend/app/main.py                   # FastAPI app factory, CORS, registers routers, startup seed
backend/app/config.py                 # Settings (DATABASE_URL, SECRET_KEY, token expiry, admin seed)
backend/app/database.py               # engine, SessionLocal, Base, get_db
backend/app/models.py                 # all SQLAlchemy models
backend/app/schemas.py                # all Pydantic schemas
backend/app/security.py               # hashing, JWT, get_current_user, require_admin, scope_query
backend/app/seed.py                   # default admin + default stages
backend/app/routers/__init__.py
backend/app/routers/auth.py           # /api/auth, /api/users
backend/app/routers/customers.py      # /api/customers
backend/app/routers/leads.py          # /api/leads
backend/app/routers/pipeline.py       # /api/pipeline
backend/app/routers/reminders.py      # /api/reminders, /api/notifications
backend/app/routers/interactions.py   # /api/interactions
backend/app/routers/reports.py        # /api/reports
backend/app/routers/dashboard.py      # /api/dashboard
backend/app/services/__init__.py
backend/app/services/auth_users.py
backend/app/services/customers.py
backend/app/services/leads.py
backend/app/services/pipeline.py
backend/app/services/reminders.py
backend/app/services/interactions.py
backend/app/services/reports.py
backend/app/services/dashboard.py
backend/tests/conftest.py             # test client, in-memory DB, admin/executive fixtures
backend/tests/test_auth_api.py
backend/tests/test_access_control_api.py
backend/tests/test_customers_api.py
backend/tests/test_leads_api.py
backend/tests/test_pipeline_api.py
backend/tests/test_reminders_api.py
backend/tests/test_interactions_api.py
backend/tests/test_reports_api.py
backend/.env.example
frontend/package.json                 # react, react-router-dom, @tanstack/react-query, tailwindcss, recharts, lucide-react, vite, vitest
frontend/vite.config.js               # port 5173, proxy /api -> http://localhost:8000
frontend/tailwind.config.js
frontend/postcss.config.js
frontend/index.html
frontend/src/main.jsx                 # entry, QueryClientProvider, Router
frontend/src/App.jsx                  # routes + protected routes
frontend/src/index.css                # Tailwind directives, base styles
frontend/src/api/client.js            # fetch wrapper with JWT and error handling
frontend/src/features/auth/AuthContext.jsx
frontend/src/features/auth/LoginPage.jsx
frontend/src/features/dashboard/DashboardPage.jsx
frontend/src/features/customers/CustomersPage.jsx
frontend/src/features/customers/CustomerDetailPage.jsx
frontend/src/features/customers/CustomerForm.jsx
frontend/src/features/customers/api.js
frontend/src/features/leads/LeadsPage.jsx
frontend/src/features/leads/LeadDetailPage.jsx
frontend/src/features/leads/LeadForm.jsx
frontend/src/features/leads/api.js
frontend/src/features/pipeline/PipelinePage.jsx
frontend/src/features/pipeline/StageAdmin.jsx
frontend/src/features/pipeline/api.js
frontend/src/features/reminders/RemindersPage.jsx
frontend/src/features/reminders/ReminderForm.jsx
frontend/src/features/reminders/NotificationBell.jsx
frontend/src/features/reminders/api.js
frontend/src/features/interactions/Timeline.jsx
frontend/src/features/interactions/InteractionForm.jsx
frontend/src/features/interactions/api.js
frontend/src/features/reports/ReportsPage.jsx
frontend/src/features/reports/api.js
frontend/src/features/users/UsersPage.jsx
frontend/src/features/users/api.js
frontend/src/components/Layout.jsx
frontend/src/components/ui.jsx        # Button, Card, Modal, Table, Badge, EmptyState, Spinner, ErrorState
frontend/tests/ui.test.jsx
README.md                             # setup and run instructions
.gitignore
```

## Data
```
users: id INTEGER PK, name TEXT, email TEXT UNIQUE, password_hash TEXT, role TEXT ('admin'|'sales_executive'), is_active BOOLEAN, created_at DATETIME
customers: id INTEGER PK, name TEXT, company TEXT, email TEXT, phone TEXT, address TEXT, notes TEXT, owner_id INTEGER FK users.id, created_at DATETIME, updated_at DATETIME
pipeline_stages: id INTEGER PK, name TEXT UNIQUE, position INTEGER, is_won BOOLEAN, is_lost BOOLEAN
leads: id INTEGER PK, name TEXT, company TEXT, email TEXT, phone TEXT, source TEXT, estimated_value NUMERIC, status TEXT ('open'|'won'|'lost'|'converted'), stage_id INTEGER FK pipeline_stages.id, owner_id INTEGER FK users.id, customer_id INTEGER FK customers.id NULL, created_at DATETIME, updated_at DATETIME
stage_history: id INTEGER PK, lead_id INTEGER FK leads.id, from_stage_id INTEGER NULL, to_stage_id INTEGER, changed_by INTEGER FK users.id, changed_at DATETIME
reminders: id INTEGER PK, title TEXT, note TEXT, due_at DATETIME, status TEXT ('pending'|'completed'), completed_at DATETIME NULL, owner_id INTEGER FK users.id, customer_id INTEGER NULL, lead_id INTEGER NULL, created_at DATETIME
interactions: id INTEGER PK, type TEXT ('call'|'email'|'meeting'|'note'), summary TEXT, occurred_at DATETIME, author_id INTEGER FK users.id, customer_id INTEGER NULL, lead_id INTEGER NULL, created_at DATETIME
```
Reminders and interactions require exactly one of customer_id / lead_id.

## API
All under `/api`, JWT bearer except login. Lists accept `page` (default 1) and `page_size` (default 20) and return `{items, total, page, page_size}`.
```
POST   /api/auth/login               body {email, password} → 200 {access_token, token_type, user}
GET    /api/auth/me                  → 200 {id, name, email, role, is_active}
GET    /api/users                    (admin) → page of {id, name, email, role, is_active, created_at}
POST   /api/users                    (admin) body {name, email, password, role} → 201 user
PATCH  /api/users/{id}               (admin) body {name?, email?, password?, role?, is_active?} → 200 user
GET    /api/customers                query q → page of customer {id, name, company, email, phone, address, notes, owner_id, owner_name, created_at, updated_at}
POST   /api/customers                body {name, company?, email?, phone?, address?, notes?} → 201 customer
GET    /api/customers/{id}           → 200 customer
PATCH  /api/customers/{id}           body partial fields → 200 customer
PATCH  /api/customers/{id}/owner     (admin) body {owner_id} → 200 customer
GET    /api/leads                    query q, status, stage_id, source → page of lead {id, name, company, email, phone, source, estimated_value, status, stage_id, stage_name, owner_id, owner_name, customer_id, created_at, updated_at}
POST   /api/leads                    body {name, company?, email?, phone?, source?, estimated_value?, stage_id?, customer_id?} → 201 lead
GET    /api/leads/{id}               → 200 lead
PATCH  /api/leads/{id}               body partial fields → 200 lead
PATCH  /api/leads/{id}/owner         (admin) body {owner_id} → 200 lead
POST   /api/leads/{id}/convert       → 200 customer
GET    /api/pipeline/stages          → 200 [{id, name, position, is_won, is_lost}]
POST   /api/pipeline/stages          (admin) body {name, is_won?, is_lost?} → 201 stage
PATCH  /api/pipeline/stages/{id}     (admin) body {name?, position?} → 200 stage
DELETE /api/pipeline/stages/{id}     (admin) → 204 (409 if leads use it)
GET    /api/pipeline/board           → 200 [{stage: {id, name, position}, count, total_value, leads: [lead]}]
POST   /api/pipeline/leads/{id}/move body {stage_id} → 200 lead
GET    /api/pipeline/leads/{id}/history → 200 [{id, from_stage_name, to_stage_name, changed_by_name, changed_at}]
GET    /api/reminders                query status, due ('today'|'overdue'|'upcoming'), customer_id, lead_id → page of reminder {id, title, note, due_at, status, completed_at, owner_id, customer_id, lead_id, is_overdue}
POST   /api/reminders                body {title, note?, due_at, customer_id?, lead_id?} → 201 reminder
PATCH  /api/reminders/{id}           body {title?, note?, due_at?} → 200 reminder
POST   /api/reminders/{id}/complete  → 200 reminder
DELETE /api/reminders/{id}           → 204
GET    /api/notifications/count      → 200 {count, overdue, due_today}
GET    /api/interactions             query customer_id, lead_id → 200 [{id, type, summary, occurred_at, author_id, author_name, customer_id, lead_id}] (newest first)
POST   /api/interactions             body {type, summary, occurred_at?, customer_id?, lead_id?} → 201 interaction
DELETE /api/interactions/{id}        → 204
GET    /api/reports/summary          query date_from, date_to, executive_id? (admin) → 200 {leads_created, leads_won, leads_lost, conversion_rate, pipeline_value, won_revenue, interactions_logged, overdue_reminders}
GET    /api/reports/breakdown        (admin) query date_from, date_to → 200 [{executive_id, executive_name, ...summary fields}]
GET    /api/reports/export           query date_from, date_to → text/csv
GET    /api/dashboard                → 200 {pipeline: [{stage_name, count, total_value}], reminders: {due_today: [reminder], overdue: [reminder]}, recent_interactions: [interaction], metrics: summary}
GET    /api/health                   → 200 {status: "ok"}
```

## Conventions
- JSON keys snake_case; datetimes ISO 8601 UTC; money as number.
- Errors: `{detail}` with 400/401/403/404/409/422.
- Executives accessing another user's record get 404; admin-only routes return 403 to executives.
- Backend runs on port 8000; frontend dev on 5173 with `/api` proxy.
- Frontend stores JWT in localStorage under `crm_token`.
