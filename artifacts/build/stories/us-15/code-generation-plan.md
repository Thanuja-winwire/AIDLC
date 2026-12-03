# US-15: Place an order (FR-4) — code generation plan
**Goal**: Customers can self-serve orders: pick services and quantities, see the total, and submit. · **Already in place**: the main has the app foundation, login/users, the orders list endpoint (`GET /api/orders`, US-4) and `staff/Orders.jsx`. US-5, US-6, US-8 and US-10 are not merged, so I build this story independently from the main and its own requirements.

## Steps
1. Backend order creation for customers — `POST /api/orders` in `routers/orders.py` and `services/order_service.py`: a customer's order is tied to their own customer record (created from their user profile if missing); needs at least one item (else 400 "Cart is empty"); only active services (else 400); stores unit price and line totals, computes the total, sets status `placed`, writes the first history row. Models/schemas get only the order-related additions at the code-map columns.
2. Customer cart screen — `pages/customer/NewOrder.jsx`: active services list, quantity controls, live cart total, submit disabled/blocked with an error message when the cart is empty, loading, error and empty states, success confirmation. Route `/orders/new` (customer) added in `App.jsx`, nav link in `Layout.jsx`.
3. Tests and README — tagged backend tests, a page test that loads `NewOrder.jsx`, README Setup / Run / Test kept complete.

## Tests
`backend/tests/test_orders_api.py` → US15-AC2, US15-AC3 (and AC1 total at the API) · `frontend/tests/new-order.test.jsx` → US15-AC1 (3 × Iron at 10 shows 30), US15-AC3 (empty cart blocked with a message), US15-AC2 (submit posts and shows the order as Placed). Each test is named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/orders.py` | US-4: View all operations (FR-4, FR-8), US-15: Place an order (FR-4) |
| `code/backend/app/services/order_service.py` | US-15: Place an order (FR-4) |
| `code/backend/tests/test_orders_api.py` | US-4: View all operations (FR-4, FR-8), US-15: Place an order (FR-4) |
| `code/frontend/src/pages/customer/NewOrder.jsx` | US-15: Place an order (FR-4) |
| `code/frontend/tests/new-order.test.jsx` | US-15: Place an order (FR-4) |

Shared/foundation files (not linked, normal approval; only the order-related additions): `backend/app/models.py`, `backend/app/schemas.py`, `backend/app/routers/__init__.py`, `backend/app/services/__init__.py`, `backend/tests/conftest.py`, `frontend/src/App.jsx`, `frontend/src/components/Layout.jsx`, `frontend/src/api.js`, `frontend/src/styles.css`, `code/README.md`.

## Questions
- `orders.py`, `order_service.py` and `POST /api/orders` are also needed by US-7 (staff create orders, not merged). I build the customer path (own customer record, `customer_id` ignored) and also accept staff/admin with `customer_id` so the endpoint is the one in the code map; the merge brings both versions together. Tell me if you'd rather I allow the customer role only.
- `main.py` already registers the orders router, so no change is needed there. `orders.py` and `test_orders_api.py` currently belong to US-4 (merged): I only add the POST route and new tests, and leave the list code unchanged. Please confirm.
- Pickup/delivery dates and slots (US-16) are accepted as optional fields and stored, with no slot pickers here.
