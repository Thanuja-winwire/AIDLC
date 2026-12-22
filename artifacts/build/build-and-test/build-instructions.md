# Build Instructions

## Prerequisites

| Item | Requirement |
|---|---|
| Node.js | 20 or later, with npm |
| PostgreSQL | 16, from `code/docker-compose.yml` or your own server |
| Shell | bash |
| Network | Access to the npm registry and Prisma engine downloads |

There is no lock file yet, so use `npm install`, not `npm ci`. Commit the generated `package-lock.json` files after the first successful run.

## Environment Variables

| Variable | Unit | Local value |
|---|---|---|
| `DATABASE_URL` | api | `postgresql://meridian:meridian@localhost:5432/meridian?schema=public` |
| `TEST_DATABASE_URL` | api | the same, with `schema=integration_test` |
| `PORT` | api | `4000` |
| `WEB_ORIGIN` | api | `http://localhost:5173` |
| `API_PROXY_TARGET` | web | `http://localhost:4000` |

## Build Steps

Run all commands from the repository root. Each block must exit with code 0.

### 1. Start the database

```bash
docker compose -f code/docker-compose.yml up -d --wait
```

In CI, a `postgres:16-alpine` service with the same user, password and database replaces this step.

### 2. Build portal-api

```bash
cd code/api
cp .env.example .env
npm install            # also runs prisma generate
npm run typecheck      # src, scripts and tests
npm run build          # writes dist/
npm run db:migrate
```

### 3. Check the migration against the data model

The first migration was written by hand, so this check is required.

```bash
cd code/api
set -a; . ./.env; set +a
npx prisma migrate diff \
  --from-url "$DATABASE_URL" \
  --to-schema-datamodel prisma/schema.prisma \
  --exit-code
```

Exit code 0 means they match. Exit code 2 means they differ, and the migration must be fixed.

### 4. Build portal-web

```bash
cd code/web
npm install
npm run typecheck
npm run build          # writes dist/
```

## Verify Build Success

| Unit | Expected artifact |
|---|---|
| portal-api | `code/api/dist/src/server.js` |
| portal-web | `code/web/dist/index.html` and `code/web/dist/assets/` |

A warning from Vite about a large JavaScript chunk is acceptable. Type errors are not.

A passing test run does not replace the type check or build.

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| `prisma generate` fails | Engine download blocked | Allow access to the Prisma download host and reinstall |
| Cannot reach the database | Database not ready or port 5432 in use | Check `docker compose ps` and `DATABASE_URL` |
| Changes return 403 | `Origin` differs from `WEB_ORIGIN` | Use `http://localhost:5173`, not `127.0.0.1` |
| Web server will not start | Port 5173 in use | Free the port; it is fixed on purpose |
