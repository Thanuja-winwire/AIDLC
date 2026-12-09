# Backend

FastAPI app, all routes under `/api`.

## Auth (US-1)

| Method | Path | Result |
|---|---|---|
| POST | `/api/auth/register` | 201 user; 409 duplicate email; 422 invalid input |
| POST | `/api/auth/login` | 200 `{access_token, token_type, user}`; 401 bad credentials or deactivated account |
| GET | `/api/auth/me` | 200 current user; 401 without a valid bearer token |

Errors are returned as `{"detail": ...}`.

## Config

Environment variables: `DATABASE_URL`, `SECRET_KEY`, CORS origins (defaults allow `http://localhost:5173`).

## Run and test

```bash
uvicorn app.main:app --reload --port 8000
pytest
```
