# Domain Entities: Expense Tracker App

## User
| Field | Type | Notes |
|---|---|---|
| id | integer | primary key |
| email | string | unique, lowercase |
| password_hash | string | bcrypt |
| created_at | datetime | UTC |

## Expense
| Field | Type | Notes |
|---|---|---|
| id | integer | primary key |
| user_id | integer | owner, required |
| amount | decimal(10,2) | 0.01 to 9,999,999.99 |
| date | date | not in the future |
| category | enum | Food, Transport, Bills, Shopping, Entertainment, Other |
| note | string(200) | optional |
| created_at, updated_at | datetime | UTC |

## PasswordResetToken
| Field | Type | Notes |
|---|---|---|
| id | integer | primary key |
| user_id | integer | the requesting user |
| token_hash | string | SHA-256 of the token |
| expires_at | datetime | created + 1 hour |
| used | boolean | default false |
| created_at | datetime | UTC |

## Value objects (not stored)
- **PageResult**: items, page, page_size (10), total_items, total_pages.
- **MonthlySummary**: month, total, by_category [{category, amount}] (all 6 categories).
- **TrendPoint**: month (YYYY-MM), total.
- **Totals**: all_time_total, current_month_total.

## Relationships
User 1 - N Expense; User 1 - N PasswordResetToken. Deleting a user is out of scope. Index on Expense(user_id, date).
