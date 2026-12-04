# Frontend Components: Expense Tracker App

Styling: Tailwind CSS (per approved architecture) with a consistent type scale, an indigo primary accent, a slate neutral scale and semantic green/amber/red states. Recharts for charts. Build follows the Enterprise UI Baseline: designed empty, loading and error states; filled primary vs outlined secondary buttons; cards with subtle elevation; responsive layout.

## Routes
| Route | Page | Access |
|---|---|---|
| /login, /register, /forgot-password, /reset-password?token= | auth pages | public |
| / | DashboardPage | protected |
| /transactions | TransactionsPage | protected |

## Hierarchy
- App (Router) > AuthProvider > ProtectedRoute > AppLayout (nav bar, user menu, logout)
- DashboardPage: MonthSelector, TotalsCards, CategoryDonut, TrendChart, MonthlyBreakdown, RecentTransactions, "Add expense" button
- TransactionsPage: Filters, ExpenseTable, Pagination, "Add expense" button
- Shared: ExpenseFormModal, ConfirmDialog, EmptyState, Spinner/Skeleton, ErrorAlert

## Components
| Component | State / props | Behaviour |
|---|---|---|
| AuthProvider | token, user; login, register, logout | Token kept in localStorage; 401 clears it and redirects to /login |
| LoginPage / RegisterPage | form values, errors, submitting | Inline validation; generic error on bad login; register logs user in |
| ForgotPasswordPage | email, sent | Always shows neutral confirmation |
| ResetPasswordPage | token (from URL), password, confirm | Min 8 chars, match check, shows expired-link error |
| MonthSelector | month (YYYY-MM), onChange | Any month, defaults to current |
| TotalsCards | all_time_total, current_month_total | Skeleton while loading |
| CategoryDonut | by_category | Hidden zero slices; empty state if month total is 0 |
| TrendChart | 6 TrendPoints | Bar chart, zero months shown |
| MonthlyBreakdown | by_category | Category list with amounts |
| RecentTransactions | 5 expenses | Empty state with Add expense prompt |
| Filters | category, date_from, date_to, sort_by, order | Changing resets page to 1; Clear filters |
| ExpenseTable | items | Edit and Delete actions per row; empty state with clear-filters action |
| Pagination | page, total_pages | 10 per page |
| ExpenseFormModal | mode add/edit, initial values | Amount, date, category select, note with 200-char counter |
| ConfirmDialog | message, onConfirm, onCancel | Used for delete (destructive red button) |

## Form validation (client, mirrors server)
- Amount: required, number, 0.01 to 9,999,999.99, max 2 decimals.
- Date: required, not after today (date input max = today).
- Category: required, one of six.
- Note: max 200 chars.
- Email: valid format; password min 8 chars.

## Data hooks (plain hooks over fetch client)
useSummary(month), useTrend(), useRecent(), useExpenses(params), plus mutation functions. After a create, edit or delete, dashboard and list data are refetched.

## API integration
| Component | Endpoint |
|---|---|
| Register / Login | POST /api/auth/register, /api/auth/login |
| Forgot / Reset | POST /api/auth/forgot-password, /api/auth/reset-password |
| ExpenseTable, Filters | GET /api/expenses |
| ExpenseFormModal | POST /api/expenses, PUT /api/expenses/{id} |
| ConfirmDialog (delete) | DELETE /api/expenses/{id} |
| Dashboard widgets | GET /api/summary/* as listed in the code map |
Exact paths must match the code map; Build verifies them literally.

## User flows
1. Register -> auto login -> empty dashboard with a prompt to add the first expense.
2. Add expense -> modal -> save -> list and dashboard refresh.
3. Delete -> confirm dialog -> permanent removal.
4. Forgot password -> neutral message -> email link -> new password -> login.
