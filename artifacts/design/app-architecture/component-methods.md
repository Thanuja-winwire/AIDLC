# Component Methods: marketplace-platform

Signatures only; detailed rules are in Functional Design. `db` = SQLAlchemy Session, `user` = authenticated User.

## core
- `hash_password(pw) -> str`, `verify_password(pw, hash) -> bool`
- `create_access_token(user_id, role) -> str`, `decode_token(token) -> payload`
- `AppError(status, code, detail)`; handlers returning `{detail, code}`
- `seed_admin(db, settings) -> None`

## auth
- `register(db, data) -> User` (role Client or Freelancer only)
- `login(db, email, password) -> TokenResponse`
- Dependencies: `get_current_user() -> User`, `require_role(*roles) -> dependency`
- Routes: POST `/api/auth/register`, POST `/api/auth/login`, GET `/api/auth/me`

## users-admin
- `list_users(db, admin, role?, status?) -> list[User]`
- `set_user_active(db, admin, user_id, active) -> User`
- Routes: GET `/api/admin/users`, POST `/api/admin/users/{id}/suspend`, POST `/api/admin/users/{id}/reactivate`

## projects
- `create_project(db, client, data)`, `update_project(db, client, id, data)`
- `publish_project(db, client, id)`, `close_project(db, client, id)`
- `list_projects(db, user, filters)` (Client: own; Freelancer: published; Admin: all)
- `get_project(db, user, id)`
- Routes: `/api/projects` (GET, POST), `/api/projects/{id}` (GET, PUT), `/api/projects/{id}/publish`, `/api/projects/{id}/close`

## proposals
- `submit_proposal(db, freelancer, project_id, data)`, `withdraw_proposal(db, freelancer, id)`
- `list_for_project(db, user, project_id)`, `list_mine(db, freelancer)`
- `accept_proposal(db, client, id) -> Contract`, `reject_proposal(db, client, id)`
- Routes: POST `/api/projects/{id}/proposals`, GET `/api/projects/{id}/proposals`, GET `/api/proposals/mine`, POST `/api/proposals/{id}/withdraw|accept|reject`

## contracts
- `list_contracts(db, user)`, `get_contract(db, user, id)`
- `complete_contract(db, client, id)`, `cancel_contract(db, client, id)`
- Routes: GET `/api/contracts`, GET `/api/contracts/{id}`, POST `/api/contracts/{id}/complete|cancel`

## milestones
- `create_milestone(db, client, contract_id, data)`, `update_milestone(db, client, id, data)`, `delete_milestone(db, client, id)`
- `list_milestones(db, user, contract_id)`
- Routes: GET/POST `/api/contracts/{id}/milestones`, PUT/DELETE `/api/milestones/{id}`

## deliverables
- `submit_deliverable(db, freelancer, milestone_id, data)`
- `accept_deliverable(db, client, id)`, `reject_deliverable(db, client, id, feedback)`
- `list_deliverables(db, user, milestone_id)`
- Routes: GET/POST `/api/milestones/{id}/deliverables`, POST `/api/deliverables/{id}/accept|reject`

## messages
- `post_message(db, user, contract_id, body)`, `list_messages(db, user, contract_id)`
- Routes: GET/POST `/api/contracts/{id}/messages` (POST denied to Admin)

## payments
- `record_payment(db, user, milestone_id, data)` (Client or Admin), `list_payments(db, user, contract_id)`
- `contract_payment_summary(db, user, contract_id) -> {contract_amount, total_paid}`
- Routes: GET `/api/contracts/{id}/payments`, POST `/api/milestones/{id}/payments`

## dashboard
- `get_dashboard(db, user) -> dict` per role. Route: GET `/api/dashboard`

## frontend
- `api.request(method, path, body?) -> Promise<T>`; `AuthContext: {user, login, register, logout}`; `<RequireRole roles>` guard; `useResource(path)` -> `{data, loading, error, reload}`
