# US-18: View payments (FR-8) — code generation plan
**Goal**: Customers see total, paid, balance, state and payment entries for their own orders · **Already in place**: users/auth, `Order`, `Payment`, `Customer` models, `orders.py` router (list only), frontend shell (App, Layout, ui, api). US-5, US-6, US-8 and US-10 are not merged yet; this story is built independently from the main.

## Steps
1. Backend: `payment_service.py` — compute paid, balance, state (unpaid / partial / paid) from the order's payments, and check the order belongs to the calling customer.
2. Backend: in `orders.py` add `GET /api/orders/{id}/payments` (list, per code map) and `GET /api/orders/{id}/payment-summary` (total, paid_amount, balance, payment_state, payments). Customers get 404 for another customer's order; staff/admin may view any. Add a payment summary schema in `schemas.py`.
3. Backend tests: `test_payments_api.py`, one tagged test per acceptance criterion.
4. Frontend: `PaymentSection` component (loading, empty "no payments yet", error states, state badge, balance) shown on the customer order page `OrderTracking.jsx`, with a route in `App.jsx` and an `api.js` call if needed.
5. Frontend tests: render the payment section (Unpaid, Partially Paid), added to `frontend/tests/app.test.jsx`.
6. README: confirm Setup / Run / Test sections stay accurate (update only if needed).

## Tests
`backend/tests/test_payments_api.py` → US18-AC1–3 · `frontend/tests/app.test.jsx` → US18-AC1–2 (display of paid, balance, state), each test named with its tag

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/__init__.py` | US-18: View payments (FR-8) |
| `code/backend/app/services/payment_service.py` | US-18: View payments (FR-8) |
| `code/backend/app/routers/orders.py` | US-18: View payments (FR-8) |
| `code/backend/app/schemas.py` | US-18: View payments (FR-8) |
| `code/backend/tests/test_payments_api.py` | US-18: View payments (FR-8) |
| `code/frontend/src/components/PaymentSection.jsx` | US-18: View payments (FR-8) |
| `code/frontend/src/pages/customer/OrderTracking.jsx` | US-18: View payments (FR-8) |
| `code/frontend/src/App.jsx` | US-18: View payments (FR-8) |
| `code/frontend/tests/app.test.jsx` | US-18: View payments (FR-8) |

## Questions
- The code map's `GET /orders/{id}/payments` returns only the entries, but the story also needs total, paid, balance and state. I'll add `GET /orders/{id}/payment-summary` for that. Is that OK, or should the summary come from `GET /orders/{id}` (US-15/US-7 territory)?
- `OrderTracking.jsx`, `orders.py`, `schemas.py` and `App.jsx` are shared with other stories; I'll make only the minimal additions for payments. `PaymentSection.jsx` isn't in the code map — OK to add it?
