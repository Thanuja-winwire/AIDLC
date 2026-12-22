# Meridian Learning Portal API

The server for the Meridian Learning Portal. It holds the data and enforces the rules for accounts, courses, quizzes, progress, certificates and reporting.

Built with Node.js, TypeScript, Express 5, Prisma and PostgreSQL.

## Requirements

- Node.js 20 or later
- PostgreSQL 16, either your own or the Docker setup in `code/docker-compose.yml`

## Local setup

Start the database from the `code/` folder:

```bash
docker compose up -d
```

Then, from `code/api/`:

```bash
cp .env.example .env
npm install          # also generates the Prisma client
npm run db:migrate   # creates the tables
npm run dev          # http://localhost:4000
```

Check that it is running:

```bash
curl http://localhost:4000/api/health
# {"status":"ok"}
```

The health check does not query the database. Sign in as the administrator to confirm that data access works.

## Create the first administrator

Set the three values and run the script once. The password needs at least 8 characters.

```bash
ADMIN_NAME="Portal Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="choose-a-password" npm run admin:create
```

If an administrator already exists, nothing changes. Learners register themselves. Administrators create instructor and administrator accounts.

## Settings

| Variable | Needed | Default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | Always | none | PostgreSQL connection string |
| `PORT` | No | `4000` | Port the API listens on |
| `WEB_ORIGIN` | In production | `http://localhost:5173` | The only origin allowed to make changes |
| `NODE_ENV` | No | none | `production` sends the session cookie over HTTPS only |
| `TEST_DATABASE_URL` | Integration test | none | A schema other than `public` |

## Calling the API directly

Every request other than `GET`, `HEAD` and `OPTIONS` must send an `Origin` header equal to `WEB_ORIGIN`, or it is refused. Sign-in sets a session cookie that lasts 8 hours.

```bash
curl -c cookies.txt -H "Origin: http://localhost:5173" -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"choose-a-password"}' \
  http://localhost:4000/api/auth/login

curl -b cookies.txt http://localhost:4000/api/auth/me
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Runs the API and restarts on changes |
| `npm run typecheck` | Checks types without building |
| `npm run build` | Compiles to `dist/` |
| `npm start` | Runs the compiled API |
| `npm test` | Unit tests, no database needed |
| `npm run test:integration` | End-to-end test against PostgreSQL |
| `npm run db:migrate` | Applies database migrations |
| `npm run admin:create` | Creates the first administrator |

**The integration test empties the schema named in `TEST_DATABASE_URL`.** It refuses to run against `public`. Never point it at data you want to keep.

## Production notes

- Set `DATABASE_URL`, `WEB_ORIGIN` and `NODE_ENV=production`, and serve over HTTPS.
- Run `npm run build`, `npm run db:migrate`, then `npm start`.
- `db:migrate`, `admin:create` and the install step use development dependencies (`prisma`, `tsx`), so do not install with `--omit=dev`.

## Layout

```text
src/
  features/<area>/   routes, service and repository for each area
  middleware/        access control, origin check, error handling
  app.ts             wires everything together
  server.ts          entry point
prisma/              data model and migrations
scripts/             first administrator
tests/               unit tests; tests/integration needs a database
```

Routes validate input, services apply the rules, and only repositories use Prisma.

## Known limitation

Certificate PDFs use built-in fonts that cover Latin characters only. Names or course titles in other scripts will not display correctly.
