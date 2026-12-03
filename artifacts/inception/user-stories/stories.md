# User Stories — Personal Expense Tracker

Persona: **Alex** (individual expense tracker). Breakdown: feature-based.

## US-1: Register, log in and log out
**As** Alex, **I want** to create an account and log in with email and password, **so that** my expenses are private to me.

**Requirements:** FR-1, FR-2, FR-8

**Target outcome:** Alex can securely access only their own data.

**Acceptance Criteria**
- AC1: Registering with a valid, unused email and a password creates an account, and Alex can log in.
- AC2: Passwords are stored hashed, never in plain text.
- AC3: Wrong credentials show a clear error and do not reveal which field was wrong.
- AC4: Registering with a duplicate or invalid email, or a too-short password, shows a validation error.
- AC5: Logging out ends the session. Protected pages and endpoints reject requests without a valid, unexpired token.

**Definition of Done:** Backend tests for register, login and token checks pass. Auth screens are styled with loading and error states.

## US-2: Add an expense
**As** Alex, **I want** to add an expense with amount, date, category and an optional description, **so that** I can record my spending.

**Requirements:** FR-3, FR-8

**Target outcome:** A new expense is saved and appears in history and totals.

**Acceptance Criteria**
- AC1: A valid expense is saved and shown immediately in the list.
- AC2: The category must be one of the predefined seven.
- AC3: An amount of zero or less, or a missing date, is rejected with a clear message.
- AC4: The expense is saved only under the logged-in user.

**Definition of Done:** API and UI form tested, with validation messages shown inline.

## US-3: Edit and delete an expense
**As** Alex, **I want** to correct or remove an expense, **so that** my records stay accurate.

**Requirements:** FR-4, FR-2, FR-8

**Target outcome:** Alex can fix mistakes, and totals update accordingly.

**Acceptance Criteria**
- AC1: Editing updates amount, date, category or description, with the same validation as adding.
- AC2: Delete asks for confirmation before removing.
- AC3: Totals, summaries and charts reflect the change.
- AC4: Editing or deleting another user's expense is rejected (not found or forbidden).

**Definition of Done:** Tests cover edit, delete and the ownership check. The confirmation dialog is implemented.

## US-4: Browse transaction history
**As** Alex, **I want** to see my expenses newest first and filter them by category and month, **so that** I can find specific transactions.

**Requirements:** FR-5

**Target outcome:** Alex can quickly find and review past expenses.

**Acceptance Criteria**
- AC1: The list is sorted newest first and shows date, category, description and amount.
- AC2: Filtering by category and/or month narrows the list correctly.
- AC3: With no expenses or no matches, a helpful empty state is shown.
- AC4: Each row has edit and delete actions.

**Definition of Done:** Filter logic is tested. Loading and empty states are designed.

## US-5: Dashboard totals and monthly summary
**As** Alex, **I want** a dashboard with my all-time total, this month's total, per-month summary and recent transactions, **so that** I understand my spending at a glance.

**Requirements:** FR-6

**Target outcome:** One clean screen shows the key numbers.

**Acceptance Criteria**
- AC1: The all-time total and current-month total are correct and formatted as currency.
- AC2: The monthly summary lists the total for each month that has expenses.
- AC3: The most recent transactions are shown, with a link to the full history.
- AC4: A new user with no data sees a friendly empty state that prompts adding the first expense.

**Definition of Done:** Summary endpoint tested. Dashboard is responsive.

## US-6: Spending charts
**As** Alex, **I want** a pie chart by category and a bar chart per month, **so that** I can see spending patterns visually.

**Requirements:** FR-7

**Target outcome:** Alex sees the distribution and the trend of spending.

**Acceptance Criteria**
- AC1: The pie chart shows each category's share of spending, with a legend and tooltips.
- AC2: The bar chart shows the total for each month.
- AC3: Charts update after expenses are added, edited or deleted.
- AC4: With no data, charts show an empty state instead of a blank area.

**Definition of Done:** Chart data endpoints tested. Charts render responsively.

## INVEST and Persona Mapping Check
All six stories are independent enough to build in order, small, testable, and valuable to Alex. Every story maps to Alex, and FR-1 to FR-8 are all covered.
