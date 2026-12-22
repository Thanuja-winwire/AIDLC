# Build Instructions (Version 2)

Version 2 code is in `code/v2/`. The version 1 code in `code/` is unchanged.

## Prerequisites

| Item | Requirement |
|---|---|
| Node.js | 20 or later, with npm |
| PostgreSQL | 16, from `code/v2/docker-compose.yml` or your own server |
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
| `VERIFICATION_URL` | api | `http://localhost:5173/verify` (required in production) |
| `TRUST_PROXY_HOPS` | api | `0` |
| `API_PROXY_TARGET` | web | `http://localhost:4000` |

## Build Steps

Run all commands from the repository root. Each block must exit with code 0.

### 1. Start the database

```bash
docker compose -f code/v2/docker-compose.yml up -d --wait
```

If the version 1 database is still running, stop it first, because both use port 5432. In CI, a `postgres:16-alpine` service with the same user, password and database replaces this step.

### 2. Build portal-api

```bash
cd code/v2/api
cp .env.example .env   # replaces any existing .env
npm install            # also runs prisma generate
npm run typecheck      # src, scripts and tests
npm run build          # writes dist/
npm run db:migrate
```

A `.env` carried over from version 1 lacks the two new settings, so compare it with `.env.example`.

### 3. Check the migration against the data model

The first migration was written by hand, so this check is required. Version 2 adds no migration.

```bash
cd code/v2/api
set -a; . ./.env; set +a
npx prisma migrate diff \
  --from-url "$DATABASE_URL" \
  --to-schema-datamodel prisma/schema.prisma \
  --exit-code
```

Exit code 0 means they match. Exit code 2 means they differ, and the migration must be fixed.

### 4. Build portal-web

```bash
cd code/v2/web
npm install
npm run typecheck
npm run build          # writes dist/
```

## Verify Build Success

| Unit | Expected artifact |
|---|---|
| portal-api | `code/v2/api/dist/src/server.js` |
| portal-web | `code/v2/web/dist/index.html` and `code/v2/web/dist/assets/` |

A warning from Vite about a large JavaScript chunk is acceptable. Type errors are not.

A passing test run does not replace the type check or build.

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| `prisma generate` fails | Engine download blocked | Allow access to the Prisma download host and reinstall |
| Cannot reach the database | Database not ready or port 5432 in use | Check `docker compose ps` and `DATABASE_URL` |
| API stops at startup in production | `VERIFICATION_URL` or `WEB_ORIGIN` not set | Set both |
| Changes return 403 | `Origin` differs from `WEB_ORIGIN` | Use `http://localhost:5173`, not `127.0.0.1` |
| Certificate lookups return 429 | More than 10 lookups in 60 seconds | Wait, or restart the local API |
| Web server will not start | Port 5173 in use | Free the port; it is fixed on purpose |
