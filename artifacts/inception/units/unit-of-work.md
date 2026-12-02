# Units of Work

## Unit 1: backend-api (Service)
**Responsibility**: All business logic and persistence, exposed as a REST API.
**Modules**: auth and users, areas and slots, vehicles, reservations, entry/exit, fees and payments, violations, reports.
**Stack**: Python, FastAPI, SQLAlchemy, SQLite, pytest. JWT-based auth with role checks (Admin, Attendant, Customer).
**Key rules owned here**: no double-booking, no double-entry, flat hourly rate rounded up with a one-hour minimum, ownership checks for Customers.

## Unit 2: frontend-web (Service)
**Responsibility**: Role-based web UI consuming the backend API.
**Modules**: login/registration, Admin screens (users, areas, slots, rates, violations, reports), Attendant screens (vehicles, reservations, entry/exit, payments, violations, occupancy), Customer screens (vehicles, reservations, history, violations).
**Stack**: React, TypeScript, Vite, Tailwind CSS. Dev proxy to the backend so local wiring works without manual setup.

## Code Organization (Greenfield)
```
code/
  backend/    # unit 1: app/, tests/, requirements.txt
  frontend/   # unit 2: src/, package.json, vite.config.ts
  README.md
```
Each unit has its own dependency manifest and is started independently.
