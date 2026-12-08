# US-3: Track, cancel and view payments on my orders — code generation plan
**Goal**: A customer can follow an order from Placed to Delivered, see what they owe, and cancel it while Placed · **Already in place**: nothing yet (empty `code/`, no other story plans). Layout follows `design/app-architecture/app-architecture.md`: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`.

## Steps
1. Backend foundation (shared, unlinked): config, DB session, JWT-based current-user dependency, models (User, Order, OrderItem, OrderStatusHistory, DeliveryTask, Payment), `main.py` with the `/api` router, `requirements.txt`
2. Backend logic and API: `order_service` (list_orders, get_order, cancel_order), `payment_service` (list_payments, payment_state), order schemas, routes `GET /api/orders`, `GET /api/orders/{id}`, `POST /api/orders/{id}/cancel`, `GET /api/orders/{id}/payments` (customer sees own only; 403/404/409 per rules BR-06, BR-17, BR-18)
3. Backend tests (US3-AC1–3)
4. Frontend: Vite + React + Tailwind foundation (package manifest, config with `/api` dev proxy to the backend, entry, routing, API client, auth context, layout), customer pages `/orders` (list) and `/orders/:id` (status, history timeline, payment state and history, cancel button when Placed) with empty, loading and error states, hooks `useOrders`, `useOrder`, `usePayments`, cancel mutation; vitest tests
5. README with `## Setup`, `## Run`, `## Test` for both units

## Tests
`code/backend/tests/test_us3_orders.py` → US3-AC1, US3-AC2, US3-AC3 · `code/frontend/src/__tests__/*.test.jsx` → page/hook coverage (order list, order detail, cancel, empty/loading/error states)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/order_service.py` | US-3: Track, cancel and view payments on my orders |
| `code/backend/app/services/payment_service.py` | US-3: Track, cancel and view payments on my orders |
| `code/backend/app/schemas/order.py` | US-3: Track, cancel and view payments on my orders |
| `code/backend/app/routers/orders.py` | US-3: Track, cancel and view payments on my orders |
| `code/backend/tests/test_us3_orders.py` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/pages/OrdersPage.jsx` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/pages/OrderDetailPage.jsx` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/hooks/useOrders.js` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/components/StatusBadge.jsx` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/components/PaymentSummary.jsx` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/components/StatusTimeline.jsx` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/__tests__/OrdersPage.test.jsx` | US-3: Track, cancel and view payments on my orders |
| `code/frontend/src/__tests__/OrderDetailPage.test.jsx` | US-3: Track, cancel and view payments on my orders |

Shared foundation files (not linked to a story, normal approval): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/{__init__,user,order,payment}.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/frontend/src/components/Layout.jsx`, `code/README.md`.

## Questions
- US-3 reads orders that US-2 creates and relies on login from US-1. I'll create the shared models and token check it needs at the architecture's paths (AI-DLC merges duplicates), and seed orders directly in tests. I will not build order creation, login, status changes or payment recording (US-2, US-1, US-5, US-6). Is that OK?
