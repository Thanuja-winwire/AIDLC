# US-2: Place an order with pickup and delivery slots — code generation plan
**Goal**: A customer can submit an order with services, quantities and pickup and delivery slots, and see it with its computed total and slots · **Already in place**: nothing yet (`code/` holds only a README). US-7 is not merged, so this story builds from the main and its own requirements, creating shared files at the paths used in the US-1 / US-3 / US-7 plans (AI-DLC merges duplicates). Layout follows `design/app-architecture/app-architecture.md`: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`.

## Steps
1. Backend foundation (shared, unlinked, created only if missing): config, DB session, JWT current-user dependency, models (User, Service, Order, OrderItem, OrderStatusHistory, DeliveryTask), `main.py` with the `/api` router, `requirements.txt` (incl. `httpx`, `pytest`), `conftest.py`
2. Order creation logic: `order_service.create_order` — validates items (at least one, active services only, positive quantity, whole for item-unit services), snapshots `unit_price`, computes line totals and order total (BR-10, BR-11), validates windows (Morning/Afternoon/Evening), dates not in the past and delivery slot after pickup slot (BR-12, BR-13), forces the customer's own id (BR-14), saves status Placed with the first status-history row (BR-19) and the unassigned pickup and delivery tasks (BR-20)
3. API: `POST /api/orders` (customer; 201 with the order, items, slots, total, status; 400 for an invalid slot or inactive/unknown service) with OpenAPI summary and response codes documented; schemas `OrderCreate`, `OrderItemCreate`, `OrderOut`
4. Backend tests (US2-AC1–3)
5. Frontend: Vite + React + Tailwind foundation if missing (shared, unlinked), page `/orders/new` (service picker with quantities, live total, pickup and delivery date and window, validation, loading and error states, redirect to the order after success), hook `useCreateOrder`; vitest tests
6. README `## Setup`, `## Run`, `## Test` (only if missing or changed)

## Tests
`code/backend/tests/test_us2_place_order.py` → US2-AC1, US2-AC2, US2-AC3 · `code/frontend/src/__tests__/NewOrderPage.test.jsx` → page coverage (total preview, validation, submit, error)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/schemas/order.py` | US-2: Place an order with pickup and delivery slots, US-3: Track, cancel and view payments on my orders |
| `code/backend/app/services/order_service.py` | US-2: Place an order with pickup and delivery slots, US-3: Track, cancel and view payments on my orders |
| `code/backend/app/routers/orders.py` | US-2: Place an order with pickup and delivery slots, US-3: Track, cancel and view payments on my orders |
| `code/backend/tests/test_us2_place_order.py` | US-2: Place an order with pickup and delivery slots |
| `code/frontend/src/pages/NewOrderPage.jsx` | US-2: Place an order with pickup and delivery slots |
| `code/frontend/src/hooks/useCreateOrder.js` | US-2: Place an order with pickup and delivery slots |
| `code/frontend/src/__tests__/NewOrderPage.test.jsx` | US-2: Place an order with pickup and delivery slots |

Shared foundation files (not linked to a story, normal approval, created only if missing): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/{__init__,user,service,order}.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/frontend/src/components/Layout.jsx`, `code/README.md`.

## Questions
- **Not merged yet**: US-7 isn't merged, so its code isn't in this view. I'll create the shared models and token check this story needs and seed users and services directly in tests.
- **Service list for the form**: the order form needs `GET /api/services?active_only=true`, which US-7 owns. I'll call it from the frontend but not build it; until US-7 merges, the form's service list stays empty in a running app. OK?
- **Who can order**: the story is the customer's own order. I'll accept only the customer role here; staff/admin creating orders for a customer (`customer_id`) belongs to US-5. OK?
- **Slot rule**: "delivery after pickup" = a later date, or the same date with a later window (Morning < Afternoon < Evening); an equal slot is rejected. OK?
- **Sibling story**: `orders.py`, `order_service.py` and `schemas/order.py` are also in US-3's plan; I'll create them with only the create pieces, and US-3 adds its own routes and functions.
