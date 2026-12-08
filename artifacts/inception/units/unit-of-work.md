# Units of Work

## Unit 1: backend (Backend API)
- **Type**: Single deployable service (FastAPI, Python) with logical modules.
- **Responsibilities**: data model (SQLite), authentication and token issuing, server-side role enforcement, and all business endpoints.
- **Modules**: auth, users, services (catalog and pricing), orders (items, slots, status history), payments, assignments (pickup and delivery tasks), feedback, dashboard.
- **Includes**: automated tests for core flows, OpenAPI docs, local setup instructions.

## Unit 2: frontend (Frontend Web App)
- **Type**: Single-page web app (React).
- **Responsibilities**: role-specific screens (Customer, Staff, Admin, Delivery Partner), login and registration, with empty, loading and error states and a polished responsive UI.
- **Modules**: auth, customer (orders, tracking, feedback), staff (order management, payments, assignments), admin (catalog, users, dashboard, feedback), delivery (task list).
- **Depends on**: the backend REST API.

## Code Organization Strategy (greenfield)
```
code/
  backend/    # FastAPI app, models, routers, tests, requirements.txt
  frontend/   # React app, package.json, dev proxy to backend
  README.md   # local setup for both units
```
Build backend first so the frontend is written against the real API contract; default ports must connect locally (frontend dev proxy to backend).
