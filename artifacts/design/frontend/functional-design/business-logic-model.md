# Business Logic Model - Frontend

## Session flow
Login -> POST /auth/login -> store token and user -> redirect to role home. Logout clears storage. On app load, if a token exists call GET /auth/me; failure clears the session.

## API wrapper
`api.js` adds the Bearer header, sends JSON, parses errors into `Error(detail)`, and signals 401 to AuthContext.

## Customer flows
1. Register -> auto login.
2. New order: load active services and slots, build item rows, submit POST /orders, go to order tracking.
3. My Orders: GET /orders; open tracking (GET /orders/{id}) showing status history, schedule, payments and a cancel button while placed.
4. Feedback: after delivered, submit POST /feedback once.
5. Profile: GET/PATCH /customers/me.

## Staff flows
1. Customers: search (GET /customers?q=), create, edit.
2. Orders: filter by status, create on behalf of a customer, open detail.
3. Order detail: advance status, reschedule, assign pickup/delivery partner (GET /users?role=delivery_partner is Admin-only, so partner choices come from a staff-readable list; see note), record payment, view history.
4. Feedback list.

Note: `GET /users` is Admin-only in the architecture. For Staff assignment, the backend Build will let Staff call `GET /users?role=delivery_partner` (read-only, partner role only). Recorded here so Build implements it consistently.

## Delivery partner flow
Tasks: GET /tasks?mine=true, show address, phone, slot and date, Mark done -> PATCH /tasks/{id}.

## Admin flows
Users (create/deactivate), Catalog and Slots CRUD, Overview (GET /reports/overview).
