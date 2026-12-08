# Integration Test Instructions

These checks go beyond health checks. They exercise real reads and writes on each model, so lazily validated ORM relationships and cross-unit contracts get touched. Nothing here runs during Build. The Verify phase runs it.

## Start everything together (per branch folder, or the merged tree)
```bash
cd <root>/backend && uvicorn app.main:app --port 8000 &
cd <root>/frontend && npm run dev &     # 5173, proxies /api -> 8000
```
Confirm `curl localhost:8000/health` returns `{"status":"ok"}` and `curl localhost:5173/api/health` returns the same through the proxy (`code/aidlc`).

## Scenario 1: Auth first (`code/aidlc`, US-01)
1. `POST /api/auth/register` with a customer, then `POST /api/auth/login`. Expect 200 and a JWT.
2. Call a protected endpoint with `Authorization: Bearer <token>`. Expect 200. Without the token, expect 401.

## Scenario 2: Customer order flow (`code/aidlc`, US-02, US-03, US-04)
1. `POST /api/orders` (write: Order, Payment, Service). Expect 201.
2. `GET /api/orders` and `GET /api/orders/{id}` (read). The order appears with a status timeline and payment summary.
3. After the order is completed, `POST` feedback on it (write: Feedback) and `GET` it back.

## Scenario 3: Admin (`code/aidlc`, US-08, US-09)
- As admin: `GET /api/users` (read User) and update a user (write User). `GET /api/dashboard` returns counts consistent with the orders created above.

## Scenario 4: Staff flows (`code/aidlc-test`, US-05, US-06, US-07, US-10)
- Services: create and list a service (`/api/services`).
- Order management: create an order, change its status, set a schedule (`/api/...` order_management routes).
- Payments and assignments: record a payment, assign staff (`payments`, `assignments`).
- Deliveries and tasks: list a staff member's tasks and update a delivery.

## Scenario 5: Frontend-to-backend contract by literal path
For each call in `frontend/src/api/*.js`, `hooks/*.js` and `pages/*.jsx`, extract the literal path (e.g. `/api/orders`). Confirm a backend route is registered at exactly that path and method. Do this per folder and again after the branches are merged. Known gap to resolve at merge: `code/aidlc-test` has no auth router, and its frontend relies on `/api/auth/*` from `code/aidlc`. Merged `main.py` must include all eleven routers under `/api`.

## Cleanup
Stop both processes and delete `laundry.db` (or the `LAUNDRY_DATABASE_URL` file).
