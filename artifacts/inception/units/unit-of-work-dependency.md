# Unit Dependency Matrix

| Unit | Depends On | Notes |
|---|---|---|
| Expense Tracker App | none | Single unit. Only external dependency is an SMTP/email service for password reset. |

Internal module dependencies: expenses and summaries depend on auth (the current user); dashboard depends on summaries and expenses.
