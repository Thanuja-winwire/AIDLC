# Services

Routers stay thin: they validate input via Pydantic schemas, call a service, and return a schema. Services hold the business logic and own all DB access through SQLAlchemy sessions.

| Service | Responsibility | Used by |
|---|---|---|
| AuthService | Create users with a bcrypt hash, verify credentials, normalise the email to lowercase | auth router |
| ExpenseService | CRUD scoped to `user_id`; applies category and month filters; enforces ownership (404 when not owned, so ids are not leaked) | expenses router, SummaryService (shares the Expense model) |
| SummaryService | SQL aggregation with `SUM` and `GROUP BY strftime('%Y-%m', date)`, scoped to `user_id` | summary router |

## Orchestration
- **Login:** the router calls `AuthService.authenticate`, then `create_access_token`, then sets the HttpOnly cookie. Attributes: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age` equal to the token expiry, and `Secure` when configured for production.
- **Authenticated requests:** the `get_current_user` dependency decodes the cookie and loads the user. Every expense and summary route depends on it.
- **CSRF:** `SameSite=Lax` plus a CORS allow-list of the single frontend origin. State-changing endpoints accept JSON only, so cross-site form posts are rejected.
- **Dashboard load:** the frontend calls `/api/summary`, `/api/summary/monthly` and `/api/summary/by-category` in parallel.
- **After a mutation:** the frontend refetches the affected data rather than keeping a client-side cache.
