# Parking Management System

A parking management system with Admin, Attendant and Customer roles.

- `backend/` - FastAPI + SQLite REST API (port 8000)
- `frontend/` - React + TypeScript + Tailwind web app (port 5173)

## Run the whole application

Start the backend first:

```bash
cd code/backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Then start the frontend in a second terminal:

```bash
cd code/frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend dev server proxies `/api` to `http://localhost:8000`, so no extra configuration is needed.

## First login

On first start the backend seeds an admin account: `admin` / `admin12345`.
Customers can self-register from the login page. The admin creates attendant accounts under **Users**.

## Typical flow

1. Admin: create an area and slots (**Areas & slots**), check rates (**Rates**).
2. Attendant or customer: register a vehicle (**Vehicles**).
3. Customer or attendant: reserve a slot (**Reservations**).
4. Attendant: record entry, then exit (the fee is calculated), then record payment (**Sessions**).
5. Attendant: log violations; admin can waive them (**Violations**).
6. Admin: review occupancy and revenue (**Reports**).

## Tests

```bash
cd code/backend && pytest
cd code/frontend && npm test
```

## Build check

```bash
cd code/frontend && npm run build
```
