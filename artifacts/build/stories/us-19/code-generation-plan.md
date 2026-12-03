# US-19: Submit feedback (FR-9) — code generation plan
**Goal**: Customers can rate (1–5) and comment on a delivered order, once per order · **Already in place**: users/auth, `Feedback` and `Order` models, `GET /api/orders` (customer sees own orders), app factory, React shell with `RequireRole`. US-5, US-6, US-8 and US-10 are not merged yet, so this story is built from the main and its own requirements.

## Steps
1. Backend: add `FeedbackCreate` / `FeedbackOut` schemas (rating 1–5, optional comment).
2. Backend: `POST /api/feedback` (customer only) in `routers/feedback.py`. It returns 404 for an order the customer doesn't own, 400 if the order isn't `delivered`, 409 if feedback already exists, and 201 on success. Rating outside 1–5 returns 400.
3. Backend: register the router in `main.py`, then write the tagged tests.
4. Frontend: customer rating UI on `pages/Feedback.jsx`. It lists the customer's delivered orders, with a star rating, an optional comment and submit, plus loading, empty, error and success states. Add the `/feedback` route in `App.jsx` and write the tests.
5. README: keep the Setup, Run and Test sections accurate (no new commands expected).

## Tests
`backend/tests/test_feedback_api.py` → US19-AC1–4 (each test named with its tag) · `frontend/tests/feedback.test.jsx` → rating UI (renders the delivered orders, submits, shows the 409 and 400 errors)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/feedback.py` | US-19: Submit feedback (FR-9) |
| `code/backend/tests/test_feedback_api.py` | US-19: Submit feedback (FR-9) |
| `code/frontend/src/pages/Feedback.jsx` | US-19: Submit feedback (FR-9) |
| `code/frontend/tests/feedback.test.jsx` | US-19: Submit feedback (FR-9) |

## Questions
- The shared files `backend/app/schemas.py`, `backend/app/main.py` and `frontend/src/App.jsx` each need a small change: new schemas, one `include_router` line, and one `/feedback` route for customers. Reply "Confirm shared edits" and I'll make them as part of step 1, 3 and 4, or tell me otherwise.
- The code map names `test_tasks_feedback_api.py`, which would be shared with the task stories. This story uses its own `test_feedback_api.py` instead, so merges don't collide.
- The staff and admin feedback list (`GET /api/feedback`) belongs to US-05 and is not built here.
