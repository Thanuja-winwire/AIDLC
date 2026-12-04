# Expense Tracker

FastAPI backend + React (Vite, Tailwind) frontend. Includes registration, login, and password reset (US-2).

## Password reset (US-2)

A user can request a password-reset link by email and set a new password with a secure, single-use token that is valid for 1 hour.

Endpoints:

- `POST /api/auth/forgot-password` with `{"email": "..."}`. It returns the same neutral 200 response whether or not the email is known.
- `POST /api/auth/reset-password` with `{"token": "...", "new_password": "..."}`. The password must be at least 8 characters. An invalid, used or expired token returns 400.

## Setup

Prerequisites: Python 3.11 or newer, Node.js.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # Windows: copy .env.example .env; set JWT_SECRET

cd ../frontend
npm install
```

Environment variables (in `backend/.env`):

| Variable | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./expenses.db` | Database connection string |
| `JWT_SECRET` | long random string | Signs login tokens |
| `JWT_EXPIRE_MINUTES` | `60` | Login token lifetime |
| `CORS_ORIGINS` | `http://localhost:5173` | Extra allowed CORS origins (comma separated) |
| `FRONTEND_ORIGIN` | `http://localhost:5173` | CORS origin, and the base of the reset link |
| `RESET_TOKEN_TTL_MINUTES` | `60` | How long a reset link is valid |
| `SMTP_HOST` | `smtp.example.com` | SMTP server. When empty, the reset link is logged to the console |
| `SMTP_PORT` | `587` | SMTP port |
| `SMTP_USERNAME` | `mailer` | SMTP user (optional) |
| `SMTP_PASSWORD` | `secret` | SMTP password (optional) |
| `SMTP_FROM` | `no-reply@example.com` | Sender address |

## Run

```bash
# terminal 1 — API on http://localhost:8000 (docs at /docs)
cd backend && uvicorn app.main:app --reload --port 8000

# terminal 2 — UI on http://localhost:5173 (proxies /api to port 8000)
cd frontend && npm run dev
```

## Test

```bash
cd backend && python -m pytest tests -v
cd frontend && npm test
```
