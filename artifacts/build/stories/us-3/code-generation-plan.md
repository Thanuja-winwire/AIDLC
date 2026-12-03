# US-3: Configure time slots — code generation plan
**Goal**: Admin defines the pickup/delivery slots customers can book; only active slots are offered · **Already in place**: nothing yet (foundation files are created here as shared files, at the code map's paths)

## Steps
1. [ ] Backend foundation (shared, unlinked): `requirements.txt`, `.env.example`, `config.py`, `database.py`, `security.py` (JWT + `require_roles`), `models.py` (all code-map tables), `main.py` (app factory, registers the slots router), package `__init__` files
2. [ ] Slots API: `TimeSlot` schemas, `routers/slots.py` — `GET /api/slots?active_only=`, `POST /api/slots` (admin), `PATCH /api/slots/{id}` (admin; deactivating never touches orders, so existing orders keep their slot)
3. [ ] Frontend foundation (shared, unlinked): `package.json`, `vite.config.js` (proxy `/api` → `localhost:8000`), `index.html`, `main.jsx`, `App.jsx` (route to the slot page), `api.js`, `AuthContext.jsx`, `styles.css`, `components/ui.jsx`, `components/Layout.jsx`
4. [ ] Admin slot screen `pages/admin/Slots.jsx` (list, add, activate/deactivate; loading, empty and error states) and `README.md` with Setup / Run / Test

## Tests
`backend/tests/test_slots_api.py` → US3-AC1–3 (add slot appears in `active_only` list; deactivated slot leaves the list; an order using a deactivated slot keeps its `pickup_slot_id`) · `frontend/tests/slots.test.jsx` → renders the admin slot page, add and toggle actions (US3-AC1, US3-AC2 tagged) · `backend/tests/conftest.py` supplies the test client, in-memory DB and admin fixture

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/slots.py` | US-03: Configure time slots (FR-6) |
| `code/backend/tests/test_slots_api.py` | US-03: Configure time slots (FR-6) |
| `code/frontend/src/pages/admin/Slots.jsx` | US-03: Configure time slots (FR-6) |
| `code/frontend/tests/slots.test.jsx` | US-03: Configure time slots (FR-6) |

Shared/foundation files (not linked, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/{__init__,main,config,database,security,models,schemas}.py`, `backend/app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/{package.json,vite.config.js,index.html}`, `frontend/src/{main.jsx,App.jsx,api.js,AuthContext.jsx,styles.css}`, `frontend/src/components/{ui.jsx,Layout.jsx}`, `README.md`.

## Questions
None. (Login endpoints belong to US-14/US-01; this story only builds the token check and role guard it needs, and tests use a signed admin token.)
