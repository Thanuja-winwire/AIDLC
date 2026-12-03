# Units of Work

## Unit 1: backend (Service)
- **Stack**: Python, FastAPI, SQLAlchemy, SQLite (dev) / PostgreSQL, JWT auth.
- **Responsibilities**: authentication and role enforcement (Admin, Staff, Delivery Partner, Customer); user, customer, service catalog, time slot, order, status history, scheduling, delivery assignment, payment and feedback modules; validation and business rules; automated API tests.
- **Modules**: auth/users, customers, catalog, slots, orders (+status history), assignments, payments, feedback.

## Unit 2: frontend (Service)
- **Stack**: React web app (responsive, mobile-friendly for Delivery Partners), calls backend REST API.
- **Responsibilities**: login/registration, role-based navigation, Admin screens (users, catalog, slots, overview, feedback), Staff screens (customers, orders, status, reschedule, assignment, payments), Delivery Partner task screens, Customer screens (order placement, slots, tracking, payments, feedback); empty/loading/error states.

## Code organization strategy
```
code/
  backend/   (app/, tests/, requirements.txt)
  frontend/  (src/, package.json)
```
Local dev: backend on port 8000, frontend dev server proxies `/api` to it.
