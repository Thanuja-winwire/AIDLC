# Business Logic Model: Expense Tracker App

Decisions from the approved plan: 60-minute JWT, generic forgot-password reply, amount 0.01-9,999,999.99 with no future dates, 10 per page newest first, 6-month trend, any month selectable, note max 200 chars with permanent delete, password min 8 chars.
Note: US-4 AC1 says 20 per page; the approved answer (10 per page) takes precedence.

## 1. Register
1. Normalize email (trim, lowercase); validate format.
2. Validate password length >= 8.
3. If email exists -> 409 "Email already registered".
4. Hash password (bcrypt), create User, issue JWT (60 min), return token + user.

## 2. Login
1. Look up user by normalized email; verify hash.
2. On any failure -> 401 "Invalid email or password" (never reveals which part failed).
3. Success -> JWT (sub = user id, exp = now + 60 min).
Logout: client discards the token. Expired/invalid token -> 401; frontend clears token and redirects to login.

## 3. Forgot password
1. Always respond 200 with the same neutral message.
2. If the user exists: invalidate prior unused tokens, generate a random token, store only its SHA-256 hash with expiry now + 1 hour, send link via EmailService (console log if no SMTP).

## 4. Reset password
1. Hash the submitted token, find a record that is unused and unexpired; else 400 "Reset link is invalid or has expired".
2. Validate new password >= 8 chars.
3. Update the user's password hash, mark token used. Old JWTs remain valid until their expiry (accepted for Simple scope).

## 5. Create / update expense
1. Validate fields (see business-rules.md).
2. Create: owner = current user. Update: load by id AND owner; missing or other user's -> 404.
3. Persist and return the expense.

## 6. Delete expense
Frontend shows a confirm dialog; on confirm, the API deletes the row permanently (owner-scoped, 404 otherwise). Cancel does nothing.

## 7. List expenses (history)
Inputs: page (default 1), category?, date_from?, date_to?, sort_by (date|amount, default date), order (asc|desc, default desc).
1. Filter by owner, then by category and inclusive date range if given.
2. Sort by chosen field; ties broken by id descending for stable paging.
3. Page size 10; return items, page, page_size, total_items, total_pages.
4. If date_from > date_to -> 422.

## 8. Summary
- Totals: all-time sum and current-calendar-month sum for the user.
- Monthly summary (month = YYYY-MM, default current): total for the month plus per-category sums; categories with no spend are returned as 0 so the breakdown always sums to the total.
- Category breakdown (donut) uses the selected month.
- Trend: last 6 calendar months ending with the current one, oldest first, each {month, total}; months with no expenses are 0.
- Recent: 5 most recent expenses (date desc, id desc).
Money is summed as Decimal and returned with 2 decimal places.

## 9. Data isolation
Every query filters by the authenticated user id; there is no endpoint that reads across users.
