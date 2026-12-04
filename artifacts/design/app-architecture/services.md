# Services

Services hold the business logic; routers only validate input, call a service and shape the response.

| Service | Responsibility | Collaborators |
|---|---|---|
| AuthService | Account creation, credential check, reset flow orchestration | Security, EmailService, DB session |
| ExpenseService | Owner-scoped CRUD and querying | DB session |
| SummaryService | Aggregations (SQL SUM/GROUP BY) scoped to user | DB session |
| EmailService | Outbound email or dev console logging | Config |

## Orchestration
- Forgot password: AuthService finds user, generates token via Security, stores hash with 1h expiry, calls EmailService.
- Reset: AuthService verifies hash, expiry and unused flag, updates password hash, marks token used.
- Every ExpenseService/SummaryService call takes user_id from the verified JWT, never from client input.
- Services are injected into routers with FastAPI dependencies; a DB session is provided per request.
