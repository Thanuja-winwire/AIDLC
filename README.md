# Order Management

## Setup
Backend: `cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt`
Frontend: `cd frontend && npm install`

## Run
Backend: `cd backend && uvicorn app.main:app --reload --port 8000`
Frontend: `cd frontend && npm run dev` (Vite on port 5173 proxies `/api` to port 8000)

## Test
Backend: `cd backend && pytest`
Frontend: `cd frontend && npm test`

## API notes
### `POST /api/orders/{id}/feedback` (customer only)
Body: `{ "rating": 1-5, "comment": "optional" }` → `201` with the saved feedback.
Errors: `404` order missing or not yours · `409` order not Delivered, or feedback already submitted · `422` rating outside 1–5.
