# US-4: Submit feedback on a delivered order — code generation plan
**Goal**: A customer can leave one rating (1–5) and comment per delivered order · **Already in place**: nothing yet (`code/` holds only a README). US-7 is not merged, so this story builds from the main and its own requirements, creating the shared foundation at the paths used by the US-1 / US-3 / US-9 plans (AI-DLC merges duplicates). Layout follows `design/app-architecture/app-architecture.md`: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`.

## Steps
1. Backend foundation (shared, unlinked, created only if missing): config, DB session, JWT current-user and `require_role` dependencies, models (User, Order, Feedback — `order_id` unique, rating 1–5, comment optional), `main.py` with the `/api` router, `requirements.txt` (incl. `httpx`, `pytest`), `conftest.py`
2. Feedback logic and API: `feedback_service.submit_feedback` (own order only → otherwise 404; status not Delivered → 409; already has feedback → 409; saves and links to the order) in the file shared with US-9's `list_feedback`; schemas in `schemas/feedback.py` (rating validated 1–5 → 422, comment optional); route `POST /api/orders/{id}/feedback` (customer only, 201) in `routers/order_feedback.py`, registered in `main.py`; rating range and 404/409/422 responses documented in the OpenAPI summary and README API note
3. Backend tests (US4-AC1–3) plus rating-range, other-customer and role checks
4. Frontend: `FeedbackForm` component (star rating picker, optional comment, submit with loading, error and "thanks, feedback received" states) and `useSubmitFeedback` hook; Vite/React/Tailwind foundation created if missing (shared, unlinked); vitest tests
5. README `## Setup`, `## Run`, `## Test` (only if missing or changed)

## Tests
`code/backend/tests/test_us4_feedback.py` → US4-AC1, US4-AC2, US4-AC3 · `code/frontend/src/__tests__/FeedbackForm.test.jsx` → component coverage (rating, submit, 409 and error states)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/feedback_service.py` | US-4: Submit feedback on a delivered order (FR7), US-9: View the dashboard and feedback |
| `code/backend/app/schemas/feedback.py` | US-4: Submit feedback on a delivered order (FR7) |
| `code/backend/app/routers/order_feedback.py` | US-4: Submit feedback on a delivered order (FR7) |
| `code/backend/tests/test_us4_feedback.py` | US-4: Submit feedback on a delivered order (FR7) |
| `code/frontend/src/components/FeedbackForm.jsx` | US-4: Submit feedback on a delivered order (FR7) |
| `code/frontend/src/hooks/useSubmitFeedback.js` | US-4: Submit feedback on a delivered order (FR7) |
| `code/frontend/src/__tests__/FeedbackForm.test.jsx` | US-4: Submit feedback on a delivered order (FR7) |

Shared foundation files (not linked to a story, normal approval, created only if missing): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/{__init__,user,order,feedback}.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/frontend/src/components/Layout.jsx`, `code/README.md`.

## Questions
- **Where the form shows**: the order detail page `OrderDetailPage.jsx` belongs to US-3. I'd build `FeedbackForm` here and need one change in that file: render it when the order is Delivered. Shall I make that one change (US-3's owner approves it), or leave the wiring to US-3? Until it is wired, I'll render the form on a small `/orders/:id/feedback` route in `App.jsx` (shared).
- **Dependencies**: login (US-1), order creation and status (US-2/5) are other stories; I'll seed users and orders directly in tests and build none of them. The feedback list (`GET /api/feedback`) is US-9's. OK?
