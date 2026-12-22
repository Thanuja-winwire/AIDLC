# Meridian Learning Portal

A learning management system with three roles, and a public page for checking certificates.

| Role | Can do |
|---|---|
| Learner | Register, browse and enroll, study lessons, take quizzes, download certificates |
| Instructor | Create courses, lessons and quizzes, publish them, view learner progress |
| Administrator | Create staff accounts, edit and deactivate users, edit, unpublish and remove courses |
| Visitor (no account) | Verify a certificate by its ID |

## Layout

| Folder | Contents | Local address |
|---|---|---|
| `api/` | Node.js, Express, Prisma and PostgreSQL | http://localhost:4000 |
| `web/` | React, Vite and MUI | http://localhost:5173 |

The two applications share no code and run separately.

## Run it locally

You need Node.js 20 or later, and Docker or your own PostgreSQL 16.

1. Start the database from this folder:

   ```bash
   docker compose up -d
   ```

2. Start the API in one terminal:

   ```bash
   cd api
   cp .env.example .env
   npm install
   npm run db:migrate
   ADMIN_NAME="Portal Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="choose-a-password" npm run admin:create
   npm run dev
   ```

3. Start the web app in a second terminal:

   ```bash
   cd web
   npm install
   npm run dev
   ```

4. Open http://localhost:5173 and sign in as the administrator. Create an instructor account there. Learners register themselves.

The web app forwards `/api` requests to http://localhost:4000. To use another API address, copy `web/.env.example` to `web/.env` and change `API_PROXY_TARGET`. The web port is fixed at 5173 because the API only accepts changes from its configured `WEB_ORIGIN`.

## Certificate verification

Anyone can open http://localhost:5173/verify, or follow "Verify a certificate" on the sign-in page, and enter a certificate ID. `/verify/<certificate ID>` shows a result directly.

Two API settings in `api/.env` matter when you host it:

- `VERIFICATION_URL` is the address printed on certificate PDFs. Set it to the hosted verification page. It is required in production.
- `TRUST_PROXY_HOPS` is the number of reverse proxies in front of the API. The lookup limit is counted per visitor address, so a wrong value makes visitors share a limit or lets them avoid it.

The web host must serve the app for any `/verify/...` address, so that direct links and reloads work.

## Check the whole flow

1. As the instructor, create a course, add a lesson and a quiz, and publish it.
2. As a new learner, enroll, complete the lesson and pass the quiz.
3. Download the certificate.
4. As the instructor, open the course's learner progress.
5. Signed out, verify the certificate by the ID printed on it.

## Tests

Run `npm run typecheck`, `npm test` and `npm run build` in both `api/` and `web/`. The API also has an end-to-end test. See `api/README.md` before running it, because it empties its test schema.
