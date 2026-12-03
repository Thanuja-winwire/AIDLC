# Business Rules — expense-tracker

| ID | Area | Rule | Stories |
|---|---|---|---|
| BR-1 | Auth | The email must be a valid format. It is trimmed and lowercased before use. | US-1 |
| BR-2 | Auth | The password must be at least 8 characters. There are no other composition rules. | US-1 |
| BR-3 | Auth | Registering an email that already exists returns 409 "Email already registered". | US-1 |
| BR-4 | Auth | The password is stored only as a bcrypt hash. | US-1 |
| BR-5 | Auth | A login failure always returns 401 "Invalid email or password", whichever field was wrong. | US-1 |
| BR-6 | Auth | A successful login sets an HttpOnly, SameSite=Lax `access_token` cookie holding a JWT with an expiry. Logout clears it. | US-1 |
| BR-7 | Auth | Every endpoint except register, login and categories requires a valid, unexpired token. Otherwise it returns 401. | US-1 |
| BR-8 | Expense | The amount must be a number greater than 0 with at most 2 decimal places. There is no upper limit. Values beyond the technical integer ceiling return 422. | US-2, US-3 |
| BR-9 | Expense | The date is required and must be a valid calendar date. Future dates are allowed. | US-2, US-3 |
| BR-10 | Expense | The category must be one of the seven predefined values. | US-2, US-3 |
| BR-11 | Expense | The description is optional, at most 200 characters, and trimmed. | US-2, US-3 |
| BR-12 | Expense | The owner is always the authenticated user. A `user_id` in the request body is ignored. | US-2 |
| BR-13 | Ownership | Every read, update and delete is scoped to the authenticated user. A missing or foreign id returns 404, so nothing is revealed about other users. | US-3 |
| BR-14 | Expense | Edit uses the same validation as add and replaces all editable fields. Delete is permanent and requires confirmation in the UI. | US-3 |
| BR-15 | History | The list is ordered by date descending, then id descending. | US-4 |
| BR-16 | History | The category filter is an exact match. An unknown category returns 422. | US-4 |
| BR-17 | History | The month filter is `YYYY-MM`. An invalid value returns 422. Both filters combine with AND. | US-4 |
| BR-18 | History | The list is paged, 10 items per page. `page` starts at 1. A page beyond the last returns an empty `items` list. A page below 1 returns 422. | US-4 |
| BR-19 | Month | A month is the calendar month of the stored expense date. There is no time zone. The "current month" is the server's current UTC date. | US-5, US-6 |
| BR-20 | Summary | `total_all_time` sums all of the user's expenses. `current_month_total` sums those in the current month. Both are 0.00 when there are none. | US-5 |
| BR-21 | Summary | `recent` holds the 5 newest expenses, ordered by BR-15. | US-5 |
| BR-22 | Charts | Monthly totals list only months that have expenses, in ascending order. Months with no expenses are not filled in. | US-5, US-6 |
| BR-23 | Charts | The pie chart is all-time only. Categories with no spending are left out. The `month` parameter of the endpoint is kept for API completeness but the dashboard does not use it. | US-6 |
| BR-24 | Display | Currency is USD, shown as `$1,234.56`. Months are shown like "March 2025". | US-5, US-6 |
| BR-25 | Errors | Errors have the shape `{detail}`. Validation is 422, auth is 401, not found is 404, conflict is 409. | all |
