# US-10: Handle assigned pickups and deliveries — code generation plan
**Goal**: A delivery partner sees only their own tasks and marks them completed, and each completion updates the order status · **Already in place**: nothing yet (empty `code/`). Layout follows `design/app-architecture/app-architecture.md` and the US-3 / US-6 plans: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`. US-6 is not merged yet, so this story is built independently from the main and its own requirements (shared foundation files are created only if missing; AI-DLC merges overlaps).

## Steps
1. Backend foundation (shared, unlinked, created only if missing): config, DB session, JWT current-user and role dependencies, models (User, Order, OrderStatusHistory, DeliveryTask), `main.py` with the `/api` router, `requirements.txt`, `conftest.py`
2. Delivery tasks: `task_service` (`list_my_tasks`, `complete_task`), schemas, `GET /api/deliveries/my` (delivery_partner only; each task with customer name, address, phone, slot) and `POST /api/deliveries/{task_id}/complete` (403 if assigned to someone else, 409 if already completed; pickup → order status Picked Up, delivery → Delivered, with a status history row)
3. Backend tests (US10-AC1–3)
4. Frontend: `TasksPage` at `/tasks` with `TaskCard`, hook `useTasks` (list + complete mutation), with empty, loading and error states; the Vite/React/Tailwind foundation is created if missing (shared, unlinked); vitest tests
5. README `## Setup`, `## Run`, `## Test` (only if missing or changed)

## Tests
`code/backend/tests/test_us10_deliveries.py` → US10-AC1, US10-AC2, US10-AC3 · `code/frontend/src/__tests__/TasksPage.test.jsx`, `TaskCard.test.jsx` → component coverage (empty, loading, error, complete action; each test named with its tag where it checks a criterion)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/task_service.py` | US-10: Handle assigned pickups and deliveries |
| `code/backend/app/schemas/task.py` | US-10: Handle assigned pickups and deliveries |
| `code/backend/app/routers/deliveries.py` | US-10: Handle assigned pickups and deliveries |
| `code/backend/tests/test_us10_deliveries.py` | US-10: Handle assigned pickups and deliveries |
| `code/frontend/src/pages/TasksPage.jsx` | US-10: Handle assigned pickups and deliveries |
| `code/frontend/src/components/TaskCard.jsx` | US-10: Handle assigned pickups and deliveries |
| `code/frontend/src/hooks/useTasks.js` | US-10: Handle assigned pickups and deliveries |
| `code/frontend/src/__tests__/TasksPage.test.jsx` | US-10: Handle assigned pickups and deliveries |
| `code/frontend/src/__tests__/TaskCard.test.jsx` | US-10: Handle assigned pickups and deliveries |

Shared foundation files (not linked to a story, normal approval, created only if missing): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/{__init__,user,order,delivery_task}.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/README.md`.

## Questions
- **Assigning tasks**: assigning partners is US-6's endpoint, so I won't build it; tests create tasks with a partner directly in the database. OK?
- **Login**: login belongs to US-1; I'll create only the token check and a minimal auth context the tasks page needs, and tests issue tokens directly. OK?
- **Customer phone/address**: taken from the order's customer (User.phone, User.address), as in the data model. OK?
