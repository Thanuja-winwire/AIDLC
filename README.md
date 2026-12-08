# Order Management

## Setup
Prerequisites: Python 3.11+, Node.js 18+.

```bash
cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
cd ../frontend && npm install
```

Environment variables (backend, all optional, defaults shown):

```bash
export DATABASE_URL="sqlite:///./app.db"
export JWT_SECRET="dev-secret-change-me"
export JWT_ALGORITHM="HS256"
export CORS_ORIGINS='["http://localhost:5173"]'
```

## Run
Backend (http://localhost:8000):

```bash
cd backend && uvicorn app.main:app --reload --port 8000
```

Frontend (http://localhost:5173, proxies `/api` to port 8000):

```bash
cd frontend && npm run dev
```

## Test
```bash
cd backend && pytest
cd frontend && npm test
```

## API notes
### `POST /api/orders/{id}/feedback` (customer only)
Body: `{ "rating": 1-5, "comment": "optional" }` → `201` with the saved feedback.
Errors: `404` order missing or not yours · `409` order not Delivered, or feedback already submitted · `422` rating outside 1–5.
