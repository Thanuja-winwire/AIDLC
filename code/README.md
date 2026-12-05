# FreelanceHub - Freelancer/Client Marketplace

React + FastAPI platform where Clients publish projects, Freelancers submit proposals, and both manage contracts, milestones, deliverables, messages and recorded payments. Roles: Admin, Client, Freelancer. Payments are recorded only; no money is moved. All amounts are USD.

## Layout
- `backend/` FastAPI, SQLAlchemy 2, SQLite, JWT auth, pytest
- `frontend/` React 18, React Router 6, Tailwind CSS, Vite, vitest

## Run locally
Backend (port 8000):
```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # optional; export the variables or rely on defaults
uvicorn app.main:app --reload --port 8000
```
Frontend (port 5173, proxies `/api` to `http://localhost:8000`):
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. An Admin is seeded on first start from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults `admin@example.com` / `ChangeMe123!`). Change these and `JWT_SECRET` outside local development.

## Tests
```
cd backend && pytest
cd frontend && npm test
```
API docs: http://localhost:8000/docs
