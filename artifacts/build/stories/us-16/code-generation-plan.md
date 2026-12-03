# US-16: Choose pickup and delivery slots — code generation plan
**Goal**: Orders carry the pickup and delivery date and slot the customer chose. · **Already in place**: the main has the foundation, the `time_slots` and `orders` models (with `pickup_date`, `pickup_slot_id`, `delivery_date`, `delivery_slot_id`) and a read-only `GET /api/orders`. US-5, US-6, US-8 and US-10 are not merged, so I build this story independently from the main and its own requirements.

## Steps
1. Schedule rules — `validate_schedule` in `services/order_service.py`: pickup and delivery dates are valid ISO dates, not in the past, delivery not before pickup, and both slots exist and are active (all failures return 400 `{detail}`); schedule fields added to the order schemas in `schemas.py`
2. Saving the schedule — `POST /api/orders` in `routers/orders.py` runs the rules and stores the chosen dates and slots on the order (items and totals are left to US-7, which owns pricing; here only the schedule is saved), registered in `main.py` only if missing
3. Date and slot picker — reusable `components/SlotPicker.jsx` (pickup and delivery date inputs plus active-slot choice from `GET /api/slots?active_only=true`, min date today, inline errors, loading and empty states) and a `scheduleApi` helper in `api.js`
4. Tests and README — tagged backend tests, a picker test that loads the component, README Setup / Run / Test kept complete

## Tests
`backend/tests/test_schedule_api.py` → US16-AC1, US16-AC2, US16-AC3 · `frontend/tests/slotpicker.test.jsx` → picker shows only active slots and blocks past or reversed dates (covers `SlotPicker.jsx`)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/order_service.py` | US-16: Choose pickup and delivery slots (FR-6) |
| `code/backend/app/routers/orders.py` | US-16: Choose pickup and delivery slots (FR-6) |
| `code/backend/tests/test_schedule_api.py` | US-16: Choose pickup and delivery slots (FR-6) |
| `code/frontend/src/components/SlotPicker.jsx` | US-16: Choose pickup and delivery slots (FR-6) |
| `code/frontend/tests/slotpicker.test.jsx` | US-16: Choose pickup and delivery slots (FR-6) |

Shared files (not linked, normal approval; only schedule-related parts): `backend/app/schemas.py`, `backend/app/main.py`, `backend/app/services/__init__.py`, `frontend/src/api.js`, `code/README.md`.

## Questions
- `order_service.py` and `routers/orders.py` are also used by US-7 (create orders) and US-15 (place an order). I'll add only the schedule rules and the schedule part of `POST /api/orders`; the merge brings the overlap together. Tell me if you'd rather I leave `POST` to US-7 and only provide the validation function.
- The code map has no picker file, so I add `components/SlotPicker.jsx` for US-15's `customer/NewOrder.jsx` to use; I won't edit `NewOrder.jsx` here (it belongs to US-15). Confirm, or tell me to create the page too.
