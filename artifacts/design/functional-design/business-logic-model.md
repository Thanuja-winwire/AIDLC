# Business Logic Model — expense-tracker

## Contract refinement: paging
The plan answer to Question 5 (page-based, 10 per page) refines the list endpoint in `code-map.md`. This is the contract Build follows:

`GET /api/expenses?category=&month=YYYY-MM&page=1 → 200 {items: [expense], total_items, page, page_size, total_pages}`

- `page_size` is fixed at 10 and is not a client parameter.
- `total_pages` is 0 when there are no items.
- Everything else in `code-map.md` is unchanged. Dashboard `recent` is a plain array of 5 expenses from the summary endpoint, not from this one.

## Workflows

### W1 Register (US-1)
1. Normalize the email (BR-1) and check the password length (BR-2). Failure returns 422.
2. If the email exists, return 409 (BR-3).
3. Hash the password, save the User and return 201 with `{id, email}`.

### W2 Login, session and logout (US-1)
1. Look up the user by normalized email and verify the hash.
2. If either fails, return 401 with the same message (BR-5). Do not reveal which part failed.
3. Create a JWT with the user id and an expiry and set the cookie (BR-6). Return `{id, email}`.
4. `GET /api/auth/me` returns the current user or 401. The frontend uses it on load to restore the session.
5. Logout clears the cookie and returns 204.

### W3 Add expense (US-2)
1. Authenticate. Validate the amount, date, category and description (BR-8 to BR-11).
2. Convert the amount to cents, set the owner from the session (BR-12) and save.
3. Return 201 with the expense. The UI closes the form, refreshes the visible data and shows a success toast.

### W4 Edit expense (US-3)
1. Authenticate and find the expense by id AND owner. If not found, return 404 (BR-13).
2. Validate as in W3, replace the fields and return 200.
3. The UI refreshes the list, totals and charts.

### W5 Delete expense (US-3)
1. The UI shows a confirmation dialog. On cancel, nothing happens.
2. On confirm, find by id AND owner (404 if not found), delete and return 204.
3. The UI refreshes data. If the current page becomes empty and is not page 1, it moves back one page.

### W6 Transaction history (US-4)
1. Read the filters and the page. Validate them (BR-16 to BR-18).
2. Query the user's expenses with the filters, ordered per BR-15. Count the total, then take 10 items for the page.
3. Return the page envelope. Changing a filter resets the page to 1.

### W7 Dashboard overview (US-5)
1. Compute total_all_time, current_month_total (BR-19, BR-20) and the 5 recent expenses (BR-21).
2. The frontend also loads monthly totals and by-category totals in parallel and renders each section independently, so one failure does not blank the page.
3. If the user has no expenses at all, the dashboard shows the first-expense empty state.

### W8 Charts (US-6)
1. Monthly: group the user's expenses by `YYYY-MM`, sum the amounts and sort ascending (BR-22).
2. Pie: group all expenses by category, sum them and drop empty categories (BR-23). Order by total descending.
3. Totals are summed as integer cents and converted to 2-decimal amounts only at the response boundary.

## Error handling summary
| Situation | Result |
|---|---|
| Missing or expired token | 401, the frontend redirects to login |
| Validation failure | 422, field messages shown inline |
| Foreign or unknown expense id | 404, "Expense not found" |
| Duplicate email | 409, shown on the register form |
| Network or server failure | An error alert with a retry button; the form data is kept |
