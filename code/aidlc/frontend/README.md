# Frontend

React 18, Vite, Tailwind, React Router.

- `npm run dev` serves on http://localhost:5173 and proxies `/api` to http://localhost:8000.
- `npm test` runs the vitest suite in `tests/`.
- `npm run build` produces a production bundle.

The session token is stored in `localStorage` as `meridian_token`. `AuthContext` restores the session from it on load.
