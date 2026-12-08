# US-6: Record payments and assign delivery partners — code generation plan
**Goal**: Staff can record payments so each order shows an accurate payment state, and assign or reassign a delivery partner to the pickup and delivery tasks · **Already in place**: nothing yet (empty `code/`). Layout follows `design/app-architecture/app-architecture.md` and US-3's plan: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`.

## Steps
1. Backend foundation (shared, unlinked, created only if missing): config, DB session, JWT current-user and role dependencies, models (User, Order, DeliveryTask, Payment), `main.py` with the `/api` router, `requirements.txt`, `conftest.py`
2. Payments: `payment_service` (`record_payment`, `payment_state`), schemas, `POST /api/orders/{id}/payments` (staff/admin; amount > 0; cash/upi/card; 409 on Cancelled orders; overpayment allowed per BR-26)
3. Assignments: `delivery_service.assign_partner`, schemas, `PUT /api/orders/{id}/assignments/{kind}` (staff/admin; partner must be an active delivery partner, else 400; 409 on completed tasks and Cancelled orders; reassign allowed)
4. Backend tests (US6-AC1–3), plus OpenAPI summaries/descriptions on both endpoints
5. Frontend: `PaymentForm` and `AssignmentPanel` components, hooks `useRecordPayment` and `useAssignPartner`, mounted on the staff order page `/manage/orders/:id`; the Vite/React/Tailwind foundation is created if missing (shared, unlinked); vitest tests
6. README `## Setup`, `## Run`, `## Test` (only if missing or changed)

## Tests
`code/backend/tests/test_us6_payments_assignments.py` → US6-AC1, US6-AC2, US6-AC3 · `code/frontend/src/__tests__/PaymentForm.test.jsx`, `AssignmentPanel.test.jsx` → component coverage (validation, loading, error, success states)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/payment_service.py` | US-3: Track, cancel and view payments on my orders, US-6: Record payments and assign delivery partners |
| `code/backend/app/services/delivery_service.py` | US-6: Record payments and assign delivery partners |
| `code/backend/app/schemas/payment.py` | US-6: Record payments and assign delivery partners |
| `code/backend/app/schemas/delivery.py` | US-6: Record payments and assign delivery partners |
| `code/backend/app/routers/payments.py` | US-6: Record payments and assign delivery partners |
| `code/backend/app/routers/assignments.py` | US-6: Record payments and assign delivery partners |
| `code/backend/tests/test_us6_payments_assignments.py` | US-6: Record payments and assign delivery partners |
| `code/frontend/src/components/PaymentForm.jsx` | US-6: Record payments and assign delivery partners |
| `code/frontend/src/components/AssignmentPanel.jsx` | US-6: Record payments and assign delivery partners |
| `code/frontend/src/hooks/usePayments.js` | US-6: Record payments and assign delivery partners |
| `code/frontend/src/hooks/useAssignments.js` | US-6: Record payments and assign delivery partners |
| `code/frontend/src/__tests__/PaymentForm.test.jsx` | US-6: Record payments and assign delivery partners |
| `code/frontend/src/__tests__/AssignmentPanel.test.jsx` | US-6: Record payments and assign delivery partners |

Shared foundation files (not linked to a story, normal approval, created only if missing): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/{__init__,user,order,payment}.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/README.md`.

## Questions
- **Partner task list (AC3)**: "the task appears in that partner's task list" is served by `GET /deliveries/my`, which belongs to US-10. I won't build it; the AC3 test will check the task's `partner_id` in the assignment response and in the database. Is that OK?
- **Overpayment**: the architecture notes say a payment must not exceed the balance, but BR-26 allows overpayment (Paid when paid ≥ total). I'll follow BR-26. OK?
- **Choosing a partner in the UI**: `GET /users` is staff-visible for customers only (US-8's endpoint), so staff can't list partners yet. I'll have the panel take partners from a `GET /api/users?role=delivery_partner` call and assume US-8 allows staff to read active partners; otherwise the dropdown stays empty until then. OK?
- **Staff order page**: `/manage/orders/:id` is US-5's page. I'll build only the two components and, if the page doesn't exist yet, a minimal shell that US-5 can extend. OK?
