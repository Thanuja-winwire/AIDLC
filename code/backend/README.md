# Decision Tracker API

Express, TypeScript and Prisma API for recording, comparing, deciding and reviewing decisions, backed by a SQLite file.

## Requirements

Node.js 20 or later.

## Run it

```bash
cd code/backend
npm install
npm run setup   # creates .env, generates the database client, applies migrations
npm run dev     # http://localhost:3001
```

The web app forwards `/api` to this port, so start the API first.

## Settings

`npm run setup` copies `.env.example` to `.env` if there is none.

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite file, relative to `prisma/` |
| `PORT` | `3001` | Port the API listens on |
| `APP_ORIGIN` | `http://localhost:5173` | The only origin allowed to send changes |

Open the web app at exactly `APP_ORIGIN`. For example, `http://127.0.0.1:5173` counts as a different origin, so changes from it are refused.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Start with reload on change |
| `npm run typecheck` | Type-check source and tests |
| `npm run build` then `npm start` | Compile and run the compiled server |
| `npm test` | Run the tests against a fresh `prisma/test.db` |
| `npm run coverage` | Run the tests with a coverage report |

## Layout

| Folder | Contents |
|---|---|
| `src/routes` | Endpoints |
| `src/middleware` | Sign-in, origin check, validation, errors |
| `src/services` | Business rules, scoring, review state |
| `src/validation` | Request body schemas |
| `prisma` | Database schema and migrations |
| `tests` | Unit and API tests |

## Good to know

- Sessions last 7 days and are held in an HTTP-only cookie. In production (`NODE_ENV=production`) the cookie requires HTTPS.
- "Today", used for review dates, is the local date of the machine running the API.
- There is no password reset.
