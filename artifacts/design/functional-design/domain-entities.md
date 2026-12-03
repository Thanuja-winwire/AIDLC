# Domain Entities — expense-tracker

Based on the approved answers in `functional-design-plan.md` and the data model in `code-map.md`.

## User
| Field | Type | Rules |
|---|---|---|
| id | integer | system-assigned, primary key |
| email | text | required, valid email format, stored lowercase, unique |
| password_hash | text | required, bcrypt hash; the plain password is never stored or returned |
| created_at | timestamp (UTC) | system-assigned |

## Expense
| Field | Type | Rules |
|---|---|---|
| id | integer | system-assigned, primary key |
| user_id | integer | required, owner (foreign key to User), set from the session, never from the request |
| amount | decimal, 2 places | greater than 0, at most 2 decimal places, no business upper limit (see note) |
| date | date (YYYY-MM-DD) | required, no time zone, any date allowed, including future dates |
| category | enumeration | one of the seven predefined categories |
| description | text, optional | at most 200 characters, trimmed, empty becomes null |
| created_at | timestamp (UTC) | system-assigned |

Storage note: amounts are held as exact integer cents (`amount_cents`) so that sums never suffer rounding errors, and are exposed as a 2-decimal `amount`. There is no business limit on the amount. The only ceiling is the technical 64-bit integer limit, and a value above it is rejected as a validation error rather than causing a server error.

## Category (fixed value list, not a table)
`Food`, `Transport`, `Bills`, `Shopping`, `Entertainment`, `Health`, `Other`

## Currency
A single fixed currency: USD, symbol "$". It is a display concern only and is not stored per expense.

## Derived (non-persisted) views
| View | Shape |
|---|---|
| Overview | total_all_time, current_month_total, current_month (YYYY-MM), recent (5 latest expenses) |
| MonthlyTotal | month (YYYY-MM), total |
| CategoryTotal | category, total |
| ExpensePage | items (up to 10 expenses), total_items, page, page_size, total_pages |

## Relationships
- One User has many Expenses (1 to N). An Expense belongs to exactly one User.
- Deleting an expense is a hard delete. There is no account deletion in scope.
