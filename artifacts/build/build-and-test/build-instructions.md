# Build Instructions

Nothing below has been run yet. The Verify pipeline runs it.

## Prerequisites

- Node.js 20 or later, with npm
- Access to the npm registry, and to Prisma's engine downloads
- No database server: SQLite is a local file
- There is no lock file, so use `npm install`, not `npm ci`. Do not enable npm caching that requires a lock file.

## Build the backend API

```bash
cd code/backend
npm install
npm run setup       # creates .env, generates the database client, applies migrations
npm run typecheck   # source and tests
npm run build       # output in dist/
```

## Build the web app

```bash
cd code/frontend
npm install
npm run typecheck   # source and tests
npm run build       # output in dist/
```

## Success criteria

Every command exits with code 0. A passing test run does not replace `typecheck` and `build`, because the test runner does not check types.

| Unit | Expected artifact |
|---|---|
| Backend API | `code/backend/dist/server.js` |
| Web app | `code/frontend/dist/index.html` and `dist/assets/` |

## Environment variables (backend only)

| Variable | Default |
|---|---|
| `DATABASE_URL` | `file:./dev.db` (relative to `prisma/`) |
| `PORT` | `3001` |
| `APP_ORIGIN` | `http://localhost:5173` |

## Start both

```bash
(cd code/backend && npm start) &
(cd code/frontend && npm run dev) &
```

`npm start` runs the compiled server, so it also proves the build output starts. To confirm they connect, this must print `401` (the request reached the API through the web app's `/api` forwarding, and you are not signed in):

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:5173/api/auth/me
```

## Troubleshooting

| Symptom | Check |
|---|---|
| Missing `@prisma/client` types | Run `npm run setup` or `npx prisma generate` in `code/backend` |
| Web app will not start | Port 5173 is in use. The port is fixed on purpose. |
| Changes return 403 | The browser address must match `APP_ORIGIN`: use `localhost`, not `127.0.0.1` |
| `/api` calls fail with a server error | The API is not running on port 3001 |
