# Learning Management System

FastAPI backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).

## Setup

Prerequisites: Python 3.11+ and Node.js 18+.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cd ../frontend
npm install
```

Environment variables (all optional, defaults suit local development):

| Variable | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./lms.db` | Database connection string |
| `JWT_SECRET` | `change-me-in-production` | Secret used to sign login tokens (`SECRET_KEY` is accepted as an alias) |
| `ACCESS_TOKEN_MINUTES` | `60` | Token lifetime in minutes |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed browser origins |

## Run

Backend (API on http://localhost:8000, health check at `/api/health`, docs at http://localhost:8000/docs):

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Frontend (app on http://localhost:5173, proxies `/api` to port 8000):

```bash
cd frontend
npm run dev
```

## Admin console

Sign in as a user with the `admin` role to reach the admin console:

| Page | Route | What you can do |
|---|---|---|
| Dashboard | `/admin` | View platform totals: users, courses, enrollments, certificates |
| Users | `/admin/users` | Search, create, edit, change role, deactivate users (you cannot deactivate yourself) |
| Courses | `/admin/courses` | List, edit, unpublish and delete courses |

The API lives under `/api/admin/*` (`totals`, `users`, `courses`) and returns 401 for anonymous callers and 403 for learners and instructors.

Instructors can open the learner roster for a course they own at `/instructor/courses/<course id>/roster`
(API: `GET /api/instructor/courses/<course id>/roster`).
## Test

Backend:

```bash
cd backend
python -m pytest tests
```

Frontend:

```bash
cd frontend
npm test
```
