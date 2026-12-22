# Decision Tracker Web App

React, TypeScript, Vite and Tailwind CSS front end for recording, comparing, deciding and reviewing decisions.

## Requirements

Node.js 20 or later, and the API from `code/backend/` running on port 3001.

## Run it

```bash
cd code/frontend
npm install
npm run dev     # http://localhost:5173
```

Open the app at exactly `http://localhost:5173`. The API refuses changes from any other address, including `http://127.0.0.1:5173`.

## How it connects to the API

The development server forwards `/api` to `http://localhost:3001`. Port 5173 is fixed: if it is already in use, the app will not start on another one.

`npm run build` writes static files to `dist/`. They need a server that also forwards `/api` to the API, and the API's `APP_ORIGIN` must match the address they are served from.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run typecheck` | Type-check source and tests |
| `npm run build` | Type-check and build |
| `npm test` | Run the tests |
| `npm run coverage` | Run the tests with a coverage report |

## Layout

| Folder | Contents |
|---|---|
| `src/api` | Typed calls to the API |
| `src/auth` | Sign-in state and protected pages |
| `src/pages` | One file per screen |
| `src/components` | Shared controls and the decision page sections |
| `src/hooks` | Loading decisions |
| `src/lib` | Formatting helpers |
| `tests` | Component and client tests |
