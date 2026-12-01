# ParkWise — Parking Management System

FastAPI + SQLAlchemy backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).
Roles: **Admin**, **Attendant**, **Customer**.

## Run the backend (port 8000)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # set JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
uvicorn app.main:app --reload --port 8000
```
On first start the admin account and default tariffs are seeded. API docs: http://localhost:8000/docs

## Run the frontend (port 5173)
```bash
cd frontend
npm install
npm run dev
```
The dev server proxies `/api` to `http://localhost:8000`.

## Tests
```bash
cd backend && pytest
```

## Notes
- Fees: rounded up to the next full hour (min 1 hour), tiered per vehicle type, daily maximum per 24h.
- Payments are recorded manually by attendants (cash/card/other).
- Set `DATABASE_URL` to use PostgreSQL instead of the default SQLite file.
