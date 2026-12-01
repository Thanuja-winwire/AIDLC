# Code Summary: food-rescue-platform

Single unit, modular monolith. Code lives under `code/backend` and `code/frontend`.

## Backend (FastAPI)
- `core`: config, DB (UTC datetime type, JSON-number quantities), JWT/bcrypt security, error envelope, role dependencies, all ORM models.
- `auth_users`: register, login, me; admin seeded at startup.
- `listings`: create, edit, withdraw, browse with category and expiry filters, `expiring_soon` (24 h).
- `requests`: submit, approve (row lock, pickup time inside window), decline, cancel, confirm receipt/handover. Releases quantity on cancel or close.
- `deliveries`: board, claim (409 for the loser), release, picked-up, delivered.
- `history_notifications`: immutable history rows, notifications, role-scoped history.
- `admin`: user approval, rejection, deactivation, dashboard totals.
- `expiry_job`: idempotent per-listing expiry, scheduled every 5 minutes.

Lock order: Listing, then DonationRequest, then DeliveryTask.

## Frontend (React + Tailwind + TanStack Query)
Role-based routes and pages for Donor, NGO, Volunteer and Admin, a notification bell polling every 30 s, and a small UI kit. Dev proxy `/api` to port 8000.

## Design deviations (recorded in the plan)
Models in one module, `create_all` instead of Alembic, single-file UI kit.

## Not executed in this phase
Tests, build and boot checks are run by the Verify phase.
