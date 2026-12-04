# User Stories - Personal Expense Tracker

Approach: feature-based, medium granularity. Single persona: P1 Alex. All stories satisfy INVEST.

## US-1 Register and Login
**As** Alex, **I want** to register and log in with email and password **so that** my expenses are private to me.
**Maps to:** FR-1.1, FR-1.2, FR-1.4 | **Persona:** P1

### Requirements
- Registration with unique email and password (min 8 chars, stored hashed)
- Login returns an expiring token; logout clears it
- All data endpoints require authentication

### Target outcome
Alex has a private account and only sees their own data.

### Acceptance Criteria
- AC1: Registering with `alex@example.com` and a 10-char password creates the account and logs Alex in.
- AC2: Registering with an already-used email shows "Email already registered".
- AC3: A 7-char password is rejected with a min-length message.
- AC4: Login with wrong password shows a generic "Invalid email or password".
- AC5: Requests without a valid or with an expired token return 401 and redirect to login.
- AC6: User B cannot read or modify user A's expenses (404/403).

### Definition of Done
Endpoints and UI implemented, passwords hashed, tests for AC1-AC6 pass.

## US-2 Password Reset
**As** Alex, **I want** to reset a forgotten password by email **so that** I can regain access.
**Maps to:** FR-1.3 | **Persona:** P1

### Requirements
- Request reset link; single-use token valid 1 hour; token stored hashed
- Without SMTP configured, link is logged to console

### Target outcome
Alex can set a new password via a secure link.

### Acceptance Criteria
- AC1: Submitting a registered email sends (or logs) a reset link.
- AC2: Submitting an unknown email shows the same neutral confirmation.
- AC3: A valid link lets Alex set a new password (min 8 chars) and then log in with it.
- AC4: An expired (>1 hour) or already-used token is rejected with a clear message.

### Definition of Done
Flow works end to end locally, tests for AC1-AC4 pass.

## US-3 Add, Edit and Delete Expenses
**As** Alex, **I want** to add, edit, delete and categorize expenses **so that** my records stay accurate.
**Maps to:** FR-2.1-FR-2.4 | **Persona:** P1

### Requirements
- Fields: amount (>0, 2 decimals), date, one fixed category, optional note
- Delete requires confirmation

### Target outcome
Alex can maintain a correct list of categorized expenses.

### Acceptance Criteria
- AC1: Adding 12.50, today, Food, "Lunch" saves and appears in the list.
- AC2: Amount 0, negative, or non-numeric is rejected with a field error.
- AC3: Category outside Food, Transport, Bills, Shopping, Entertainment, Other is rejected.
- AC4: Editing amount to 15.00 updates the record and totals.
- AC5: Delete shows a confirmation; confirming removes it, cancelling keeps it.

### Definition of Done
CRUD API and form UI done with validation; tests for AC1-AC5 pass.

## US-4 Transaction History
**As** Alex, **I want** to browse, filter and sort my expenses **so that** I can find past spending.
**Maps to:** FR-3.1, FR-3.2 | **Persona:** P1

### Requirements
- Newest first, paginated (e.g. 20 per page)
- Filter by category and date range; sort by date or amount

### Target outcome
Alex quickly finds any transaction.

### Acceptance Criteria
- AC1: List shows newest first, 20 per page, with page controls.
- AC2: Filtering Category=Food and a date range returns only matching items.
- AC3: Sorting by amount descending orders highest first.
- AC4: No matches shows an empty state with a clear-filters action.

### Definition of Done
Endpoint and UI done; tests for AC1-AC4 pass.

## US-5 Dashboard, Summaries and Charts
**As** Alex, **I want** a dashboard with totals, monthly summary and charts **so that** I understand my spending.
**Maps to:** FR-4.1-FR-4.4 | **Persona:** P1

### Requirements
- All-time and current-month totals
- Monthly summary with per-category breakdown for a selected month
- Category donut chart and monthly trend chart
- Recent transactions widget

### Target outcome
Alex sees spending patterns at a glance.

### Acceptance Criteria
- AC1: Expenses of 10.00 and 20.00 this month show current-month total 30.00.
- AC2: Selecting a month shows its total and per-category amounts summing to that total.
- AC3: Donut shows category share; bar/line chart shows the last 6 months.
- AC4: Dashboard shows the 5 most recent transactions.
- AC5: A new user sees designed empty states, with loading and error states for data fetches.

### Definition of Done
Summary endpoints, charts and responsive dashboard done; tests for AC1-AC5 pass.
