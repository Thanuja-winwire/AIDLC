# Code Generation Plan: backend-api

Single source of truth for generating unit 1. Code lives in `code/backend/`. Tests are written here and executed in Verify.

## Unit Context
- **Stack**: Python, FastAPI, SQLAlchemy 2, SQLite, JWT (python-jose), bcrypt (used directly), pytest.
- **Depends on**: nothing. The frontend-web unit calls this API under `/api` (port 8000).
- **Entities owned**: User, ParkingArea, Slot, Vehicle, Reservation, ParkingSession, Rate, Payment, Violation.
- **Design inputs**: domain-entities.md, business-rules.md, business-logic-model.md, app-architecture.md.
- **Stories**: US-1 to US-17 (all need the API).

## Steps
- [x] **Step 1 - Foundation**: requirements, config, database, models, schemas, security, dependencies, app entry point (with admin seeding and default rates).
- [x] **Step 2 - Business logic and API**: the eight services (auth, inventory, vehicle, reservation, parking, billing, violation, report) and their routers.
- [x] **Step 3 - Tests and documentation**: pytest suite for auth, inventory, reservations, parking and billing, violations and reports; backend README.

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/backend/requirements.txt | US-14: Register and log in (FR-1) |
| code/backend/pytest.ini | US-14: Register and log in (FR-1) |
| code/backend/.gitignore | US-14: Register and log in (FR-1) |
| code/backend/app/__init__.py | US-14: Register and log in (FR-1) |
| code/backend/app/config.py | US-14: Register and log in (FR-1) |
| code/backend/app/database.py | US-14: Register and log in (FR-1) |
| code/backend/app/models.py | US-1: Manage user accounts (FR-1); US-2: Manage parking areas (FR-2); US-3: Manage parking slots (FR-2); US-4: Configure hourly rates (FR-6); US-9: Record vehicle entry (FR-5); US-16: Reserve a slot (FR-4) |
| code/backend/app/schemas.py | US-1: Manage user accounts (FR-1); US-2: Manage parking areas (FR-2); US-3: Manage parking slots (FR-2); US-7: Register a vehicle for a customer (FR-3); US-8: Create and cancel reservations on behalf of customers (FR-4); US-10: Record vehicle exit and fee (FR-5, FR-6); US-12: Log and settle violations (FR-7) |
| code/backend/app/security.py | US-14: Register and log in (FR-1) |
| code/backend/app/deps.py | US-1: Manage user accounts (FR-1); US-14: Register and log in (FR-1) |
| code/backend/app/errors.py | US-14: Register and log in (FR-1) |
| code/backend/app/main.py | US-14: Register and log in (FR-1); US-1: Manage user accounts (FR-1) |
| code/backend/app/services/__init__.py | US-14: Register and log in (FR-1) |
| code/backend/app/services/auth_service.py | US-1: Manage user accounts (FR-1); US-14: Register and log in (FR-1) |
| code/backend/app/services/inventory_service.py | US-2: Manage parking areas (FR-2); US-3: Manage parking slots (FR-2) |
| code/backend/app/services/vehicle_service.py | US-7: Register a vehicle for a customer (FR-3); US-15: Manage my vehicles (FR-3) |
| code/backend/app/services/reservation_service.py | US-8: Create and cancel reservations on behalf of customers (FR-4); US-16: Reserve a slot (FR-4) |
| code/backend/app/services/parking_service.py | US-9: Record vehicle entry (FR-5); US-10: Record vehicle exit and fee (FR-5, FR-6); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/backend/app/services/billing_service.py | US-4: Configure hourly rates (FR-6); US-10: Record vehicle exit and fee (FR-5, FR-6); US-11: Record payments (FR-6) |
| code/backend/app/services/violation_service.py | US-5: Waive violations (FR-7); US-12: Log and settle violations (FR-7); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/backend/app/services/report_service.py | US-6: View occupancy and revenue reports (FR-8); US-13: View current occupancy (FR-8) |
| code/backend/app/routers/__init__.py | US-14: Register and log in (FR-1) |
| code/backend/app/routers/auth.py | US-14: Register and log in (FR-1) |
| code/backend/app/routers/users.py | US-1: Manage user accounts (FR-1) |
| code/backend/app/routers/inventory.py | US-2: Manage parking areas (FR-2); US-3: Manage parking slots (FR-2) |
| code/backend/app/routers/vehicles.py | US-7: Register a vehicle for a customer (FR-3); US-15: Manage my vehicles (FR-3) |
| code/backend/app/routers/reservations.py | US-8: Create and cancel reservations on behalf of customers (FR-4); US-16: Reserve a slot (FR-4) |
| code/backend/app/routers/sessions.py | US-9: Record vehicle entry (FR-5); US-10: Record vehicle exit and fee (FR-5, FR-6); US-11: Record payments (FR-6); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/backend/app/routers/rates.py | US-4: Configure hourly rates (FR-6) |
| code/backend/app/routers/violations.py | US-5: Waive violations (FR-7); US-12: Log and settle violations (FR-7); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/backend/app/routers/reports.py | US-6: View occupancy and revenue reports (FR-8); US-13: View current occupancy (FR-8) |
| code/backend/tests/__init__.py | US-14: Register and log in (FR-1) |
| code/backend/tests/conftest.py | US-14: Register and log in (FR-1) |
| code/backend/tests/test_auth.py | US-1: Manage user accounts (FR-1); US-14: Register and log in (FR-1) |
| code/backend/tests/test_inventory.py | US-2: Manage parking areas (FR-2); US-3: Manage parking slots (FR-2); US-7: Register a vehicle for a customer (FR-3); US-15: Manage my vehicles (FR-3) |
| code/backend/tests/test_reservations.py | US-8: Create and cancel reservations on behalf of customers (FR-4); US-16: Reserve a slot (FR-4) |
| code/backend/tests/test_parking_billing.py | US-4: Configure hourly rates (FR-6); US-9: Record vehicle entry (FR-5); US-10: Record vehicle exit and fee (FR-5, FR-6); US-11: Record payments (FR-6); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/backend/tests/test_violations_reports.py | US-5: Waive violations (FR-7); US-12: Log and settle violations (FR-7); US-6: View occupancy and revenue reports (FR-8); US-13: View current occupancy (FR-8) |
| code/backend/README.md | US-14: Register and log in (FR-1) |
