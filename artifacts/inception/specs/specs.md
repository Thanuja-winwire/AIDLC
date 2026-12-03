# Specification — Personal Expense Tracker

## 1. Overview
A web application where authenticated users record and manage daily expenses and view totals, monthly summaries, transaction history and simple charts on a clean dashboard.

## 2. Decisions (from approved Q&A)
| Area | Decision |
|---|---|
| Stack | Python (FastAPI) backend + React web frontend |
| Storage | SQLite |
| Auth | Email + password, hashed passwords (bcrypt), JWT |
| Categories | Predefined fixed list (Food, Transport, Bills, Shopping, Entertainment, Health, Other) |
| Charts | Pie chart by category + monthly bar chart |

## 3. Functional Requirements
- FR-1 Register and log in with email and password; log out. Passwords stored hashed.
- FR-2 Each user sees only their own data.
- FR-3 Add an expense: amount (>0), date, category (predefined), optional description.
- FR-4 Edit and delete an existing expense (delete asks for confirmation).
- FR-5 Transaction history: list of expenses, newest first, filterable by category and month.
- FR-6 Dashboard shows: total expenses (all time), current month total, monthly summary (totals per month), and recent transactions.
- FR-7 Charts: pie chart of spending by category; bar chart of spending per month.
- FR-8 Validation and clear error messages for invalid input and failed login.

## 4. Non-Functional Requirements
- Security: bcrypt hashing, JWT with expiry, authorization on all expense endpoints, input validation, CORS restricted to the frontend origin.
- Usability: responsive, polished UI with a consistent design system; designed empty, loading and error states.
- Performance: normal operations respond in under 500 ms for typical personal data volumes.
- Maintainability: REST API with automated tests for backend logic.
- Local dev: frontend and backend connect by default (dev proxy / matching ports).

## 5. Out of Scope
Custom categories, multi-currency, budgets, recurring expenses, import/export, password reset, social login.

## 6. Assumptions
- Single currency (display in USD-style formatting).
- Single deployable unit (backend + frontend in one repository).
- Simple workflow: minimal abstraction, with quality ceiling unchanged.
