# Frontend Components — expense-tracker

## Styling approach
React + Vite, **Tailwind CSS** as the single styling system, **Recharts** for charts, and a small shared UI kit in `components/ui.jsx`. Design tokens:
- Brand accent: indigo. Neutrals: slate. Semantic colors: emerald (success), amber (warning), rose (error).
- A real type scale (page title, section title, body, caption) and a consistent 4px spacing grid.
- Cards use a border, a soft shadow and rounded corners. Primary buttons are filled and secondary ones outlined. Destructive actions are rose.
- Each interactive control has hover, focus-ring and disabled states.
- Each data area has a designed loading skeleton or spinner, an empty state with an icon and a call to action, and an error alert with retry.
- The layout is responsive from phone to desktop.

## Hierarchy
```
App
  AuthProvider
    Routes
      /login        LoginPage
      /register     RegisterPage
      ProtectedRoute
        Layout (top nav, user menu, logout)
          /               DashboardPage
          /transactions   TransactionsPage
```

## Components
| Component | Props | State | Backend use |
|---|---|---|---|
| AuthContext / AuthProvider | children | user, loading | GET /api/auth/me, POST login, register, logout |
| ProtectedRoute | children | none | reads user and loading; redirects to /login |
| LoginPage, RegisterPage | none | email, password, errors, submitting | POST /api/auth/login, POST /api/auth/register |
| Layout | children | menu open | logout |
| DashboardPage | none | summary, monthly, byCategory, each with loading/error; formOpen | GET /api/summary, /api/summary/monthly, /api/summary/by-category |
| SummaryCards | total, monthTotal, monthLabel | none | none |
| CategoryPieChart | data | none | none (data from the dashboard) |
| MonthlyBarChart | data | none | none (data from the dashboard) |
| TransactionsPage | none | items, page, totalPages, category, month, loading, error, editing, deleting | GET /api/expenses, DELETE /api/expenses/{id} |
| ExpenseTable | items, onEdit, onDelete | none | none |
| ExpenseForm | expense (optional), categories, onSaved, onClose | fields, errors, submitting | GET /api/categories, POST and PUT /api/expenses |
| ConfirmDialog | title, message, onConfirm, onCancel, busy | none | none |
| ui.jsx | Button, Input, Select, Card, Spinner, EmptyState, ErrorAlert, Toast | none | none |

## Interaction flows
- **Register:** submit, then on success go to /login with a success message. A 409 shows an inline error under the email field.
- **Login:** submit, then on success go to the dashboard. A 401 shows the generic error alert.
- **Session restore:** on load, call `/api/auth/me`. While loading, show a full-page spinner. On 401, go to /login. Any 401 from another call clears the user and redirects.
- **Add:** "Add expense" opens the form modal. On success, close it, show a toast and reload the page's data.
- **Edit:** the row action opens the same form pre-filled. On success it behaves as Add.
- **Delete:** the row action opens ConfirmDialog. On confirm, delete, show a toast and reload; step back a page if the current one is now empty.
- **Filters:** category select and month picker. Changing either resets to page 1. A "Clear filters" action appears when any is set.
- **Paging:** Previous and Next buttons and "Page X of Y", shown only when there is more than one page.

## Form validation (client side, mirrors BR rules; the server stays authoritative)
| Field | Rule | Message |
|---|---|---|
| Email | valid format | "Enter a valid email address" |
| Password | at least 8 characters | "Password must be at least 8 characters" |
| Amount | number above 0, at most 2 decimals | "Enter an amount greater than 0 with up to 2 decimals" |
| Date | required | "Choose a date" |
| Category | one of the list | "Choose a category" |
| Description | at most 200 characters | "Keep the description under 200 characters" |

## Display rules
- Currency is formatted as USD (`$1,234.56`) through `formatCurrency`. A month is shown as "March 2025" through `formatMonth`.
- The pie chart has a legend, tooltips and one color per category. The bar chart has one bar per month with a currency tooltip and axis. Both show an EmptyState with no data.
- Dashboard empty state for a new user: "No expenses yet" with an "Add your first expense" button.

## Accessibility
Labels on every input, `aria-live` on error alerts, keyboard-closable dialogs with focus trapped, and visible focus rings.
