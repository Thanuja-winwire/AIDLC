# Specification: Personal Expense Tracker

Workflow type: Simple | Version: 1

## 1. Overview
A web application where authenticated users record and manage daily expenses, categorize them, and view totals, monthly summaries, transaction history and simple charts on a clean dashboard.

## 2. Technology Decisions (from approved answers)
- Backend: Python (FastAPI preferred; Flask acceptable), REST JSON API
- Frontend: React web app
- Storage: SQLite (file-based)
- Auth: email + password, with password reset by email
- Categories: fixed list (Food, Transport, Bills, Shopping, Entertainment, Other)

## 3. Functional Requirements

### FR-1 Authentication
- FR-1.1 Register with email and password (unique email, password min length 8, stored hashed).
- FR-1.2 Login/logout; session via token (e.g. JWT) with expiry.
- FR-1.3 Password reset by email: request a reset link, single-use time-limited token (e.g. 1 hour), set a new password.
- FR-1.4 Data isolation: every user sees and modifies only their own expenses.

### FR-2 Expense management
- FR-2.1 Add an expense: amount (> 0, 2 decimals), date, category, optional description/note.
- FR-2.2 Edit any field of an existing expense.
- FR-2.3 Delete an expense, with confirmation.
- FR-2.4 Categorize each expense using exactly one category from the fixed list.

### FR-3 Transaction history
- FR-3.1 List expenses, newest first, paginated.
- FR-3.2 Filter by category and date range; sort by date or amount.

### FR-4 Dashboard and reporting
- FR-4.1 Total expenses (all time) and total for the current month.
- FR-4.2 Monthly summary: total per month and per-category breakdown for a selected month.
- FR-4.3 Charts: spending by category (pie/donut) and monthly totals trend (bar/line).
- FR-4.4 Recent transactions widget on the dashboard.

## 4. Non-Functional Requirements
- Security: bcrypt/argon2 password hashing; reset tokens stored hashed; input validation server-side; CORS limited to the frontend origin; no secrets in code (env config).
- Performance: dashboard responses under ~500 ms for up to ~10k expenses per user.
- Usability: responsive, polished UI with deliberate type scale, colour system, empty/loading/error states.
- Reliability: clear error messages; data persisted in SQLite.
- Maintainability: layered backend (routes, services, models), automated unit/API tests.
- Email: SMTP configurable by env; in local dev, the reset link may be logged to console if SMTP is not configured.

## 5. Data Model (logical)
- User: id, email (unique), password_hash, created_at
- PasswordResetToken: id, user_id, token_hash, expires_at, used
- Expense: id, user_id, amount, date, category, note, created_at, updated_at

## 6. API Outline
- POST /auth/register, /auth/login, /auth/forgot-password, /auth/reset-password
- GET/POST /expenses; GET/PUT/DELETE /expenses/{id}
- GET /summary/total, /summary/monthly?month=YYYY-MM, /summary/by-category
- GET /categories

## 7. Out of Scope
Custom categories, multi-currency, budgets, recurring expenses, data export, social login, mobile native apps.

## 8. Assumptions
- Single currency; amounts displayed in a configurable symbol.
- Single-unit application (backend + frontend in one deliverable).
- Local deployment; production hosting handled later if at all.

## 9. Acceptance Summary
A user can register, log in, reset a forgotten password, add/edit/delete categorized expenses, browse and filter history, and view totals, monthly summaries and charts, seeing only their own data.
