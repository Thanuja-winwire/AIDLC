# Build and Test Summary

- Unit: `parking-management-app` (FastAPI backend and React/Tailwind frontend).
- Build: `pip install -r requirements.txt`, `python -m compileall app`, `npm install`, `npm run build`.
- Tests: `pytest` for the backend. Integration and smoke checks are described in the integration test instructions.
- Local wiring: backend on port 8000, Vite dev server proxies `/api` to it.
- Nothing has been executed in Build. Verify runs everything.
