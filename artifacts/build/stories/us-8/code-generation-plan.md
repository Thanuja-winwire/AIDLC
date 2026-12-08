# US-8: Manage staff and delivery partner accounts — code generation plan
**Goal**: An Admin creates and deactivates Staff and Delivery Partner accounts, and only Admin can reach user management · **Already in place**: nothing merged yet (`code/` has only the app shell). US-1 owns the `User` model, `auth_service` and login; this story builds on them at the paths in `design/app-architecture/app-architecture.md` (`code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`) and reuses the same foundation files (AI-DLC merges duplicates).

## Steps
1. Backend schemas and service: `user_schemas` (create: name, email, phone, temporary password, role limited to `staff` | `delivery_partner`; response without the password hash; activate/deactivate body), `user_service` (`create_user` with hashed password and duplicate email → 409, `set_active`, `list_users`)
2. Backend API under `/api/users`, admin only via `require_role("admin")`: `POST /users` (201), `PATCH /users/{id}` (`{is_active}`), `GET /users?role=` (staff and delivery partners for the admin screen); register the router in `main.py`; OpenAPI summaries and role/response codes documented
3. Inactive-user login: `authenticate` refuses a deactivated user with 401 (a one-line check in US-1's `auth_service.py`, see Questions)
4. Backend tests (US8-AC1–3)
5. Frontend admin screen `/admin/users` (admin-only route): table of staff and delivery partners with role and status badges, a create-user form (validation, error and loading states), activate/deactivate button, empty state; API client functions; route and nav link; vitest tests
6. README: `## Setup`, `## Run`, `## Test` kept accurate; role enforcement for `/api/users` documented in the API reference section

## Tests
`code/backend/tests/test_us8_users.py` → US8-AC1 (admin creates a delivery partner, who then logs in with role `delivery_partner`), US8-AC2 (deactivated user's login returns 401), US8-AC3 (staff calling `/api/users` gets 403; also customer and no token) · `code/frontend/src/__tests__/UsersPage.test.jsx` → page coverage (list, create, deactivate, error states)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/schemas/user.py` | US-8: Manage staff and delivery partner accounts |
| `code/backend/app/services/user_service.py` | US-8: Manage staff and delivery partner accounts |
| `code/backend/app/routers/users.py` | US-8: Manage staff and delivery partner accounts |
| `code/backend/tests/test_us8_users.py` | US-8: Manage staff and delivery partner accounts |
| `code/frontend/src/pages/UsersPage.jsx` | US-8: Manage staff and delivery partner accounts |
| `code/frontend/src/api/users.js` | US-8: Manage staff and delivery partner accounts |
| `code/frontend/src/__tests__/UsersPage.test.jsx` | US-8: Manage staff and delivery partner accounts |

Shared files not linked to a story (normal approval, created or edited only if needed): `code/backend/app/main.py` (register users router), `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/user.py` and `code/backend/app/services/auth_service.py` (US-1's; one-line inactive check), `code/backend/tests/conftest.py`, `code/frontend/src/App.jsx` (route `/admin/users`), `code/frontend/src/components/Layout.jsx` (nav link), `code/README.md`.

## Questions
- **Login check (AC2)**: this needs one change in US-1's `auth_service.py` (reject `is_active = false` with 401). May I make that single change, to be approved by US-1's owner? If US-1 already has it when merged, I'll skip it.
- **Scope of `GET /users`**: the architecture also lists staff access to customers (for US-5 order creation). I'll build only the admin listing of staff/partners here; the staff-facing customer list belongs to another story. OK?
- **Roles creatable**: `staff` and `delivery_partner` only (per the story); the admin role is not creatable here. OK?
