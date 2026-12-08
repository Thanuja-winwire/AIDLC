# US-7: Manage services and pricing — code generation plan
**Goal**: Admin maintains the service catalog (create, edit, deactivate with prices) that customers and staff order from · **Already in place**: nothing yet (empty `code/`). Layout follows `design/app-architecture/app-architecture.md` and the US-3 / US-6 plans: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`.

## Steps
1. Backend foundation (shared, unlinked, created only if missing): config, DB session, JWT current-user and `require_role` dependencies, models (User, Service, Order, OrderItem), `main.py` with the `/api` router, `requirements.txt`, `conftest.py`
2. Catalog logic: `catalog_service` (`list_services`, `create_service`, `update_service`, `deactivate_service`), `schemas/service.py`
3. API: `GET /api/services` (any role, `?active_only`), `POST /api/services`, `PUT /api/services/{id}`, `DELETE /api/services/{id}` (soft-deactivate, BR-07); write routes admin only (403 otherwise)
4. Backend tests (US7-AC1–3). AC3 seeds an order with a snapshot `unit_price`, changes the service price, and checks the order total and line price are unchanged
5. Frontend: `/admin/services` catalog screen (table, create/edit form, deactivate action) with empty, loading and error states, hook `useServices` (list and mutations), Vite/React/Tailwind foundation created if missing (shared, unlinked); vitest tests
6. README `## Setup`, `## Run`, `## Test` (only if missing or changed)

## Tests
`code/backend/tests/test_us7_services.py` → US7-AC1, US7-AC2, US7-AC3 · `code/frontend/src/__tests__/ServicesPage.test.jsx`, `ServiceForm.test.jsx` → page/component coverage (empty, loading, error, create, edit, deactivate)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/models/service.py` | US-7: Manage services and pricing |
| `code/backend/app/services/catalog_service.py` | US-7: Manage services and pricing |
| `code/backend/app/schemas/service.py` | US-7: Manage services and pricing |
| `code/backend/app/routers/services.py` | US-7: Manage services and pricing |
| `code/backend/tests/test_us7_services.py` | US-7: Manage services and pricing |
| `code/frontend/src/pages/ServicesPage.jsx` | US-7: Manage services and pricing |
| `code/frontend/src/components/ServiceForm.jsx` | US-7: Manage services and pricing |
| `code/frontend/src/hooks/useServices.js` | US-7: Manage services and pricing |
| `code/frontend/src/__tests__/ServicesPage.test.jsx` | US-7: Manage services and pricing |
| `code/frontend/src/__tests__/ServiceForm.test.jsx` | US-7: Manage services and pricing |

Shared foundation files (not linked to a story, normal approval, created only if missing): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/{__init__,user,order}.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/frontend/src/components/Layout.jsx`, `code/README.md`.

## Questions
- **Price rule**: the story says price ≥ 0, but business rule BR-09 says price must be positive. I'll follow the story (0 allowed, negative rejected with 422). OK?
- **Dependencies**: login (US-1) and order creation (US-2) are other stories. I'll create only the shared token check and models this story needs, and seed users and orders directly in tests. OK?
- **Price changes and existing orders (AC3)**: orders keep their `unit_price` snapshot per the design, so nothing extra is needed beyond not touching order items on update. I won't build order endpoints. OK?
