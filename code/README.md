# Warranty Service Platform

Register purchased products, track warranty periods, submit service requests, assign technicians, schedule repairs, log replacement parts and keep a service history. Roles: **Admin**, **Customer**, **Technician**.

- Backend: Spring Boot 3, Java 17, Maven, PostgreSQL, JWT (`code/backend`)
- Frontend: React, Vite, Tailwind CSS (`code/frontend`)

## Run with Docker

```bash
cp .env.example .env      # adjust secrets
docker compose up --build
```

- App: http://localhost:5173 (nginx serves the UI and proxies `/api` to the backend)
- Backend API: http://localhost:8080
- Default admin: `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` (created on first start if no admin exists)

## Run locally

Requires Java 17, Maven, Node 20 and PostgreSQL.

```bash
# backend (port 8080)
cd backend && mvn spring-boot:run

# frontend (port 5173, proxies /api to localhost:8080)
cd frontend && npm install && npm run dev
```

Backend settings come from environment variables (see `.env.example`); defaults point to a local PostgreSQL database `warranty`.

## Tests

```bash
cd backend && mvn test      # JUnit, H2 in-memory
cd frontend && npm test     # Vitest
```

## Roles

- **Customer**: registers products, sees warranty status, submits and tracks requests, views service history.
- **Technician**: sees assigned jobs and schedule, updates status, logs parts and notes.
- **Admin**: manages users and roles, assigns technicians, schedules repairs, edits warranty and all records.
