# Code Summary: warranty-service-platform

All 13 stories (US-1 to US-13) are implemented across:
- `code/backend`: Spring Boot app with domain, repositories, security (JWT), services, controllers, tests.
- `code/frontend`: React/Vite/Tailwind app with pages, components, hooks, tests.
- `code/README.md`, `.env.example`, `.gitignore`, `docker-compose.yml`, Dockerfiles, nginx config.

Local wiring: the backend listens on 8080; the Vite dev server proxies `/api` to it; in Docker, nginx proxies `/api` to `backend:8080`.

Known gaps: dashboard and product detail only see the first 100 requests (paged list); `ServiceRequestService.unused()` is a harmless leftover helper. Nothing has been compiled or run; Verify does that.
