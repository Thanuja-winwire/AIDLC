# Integration Test Instructions

## Purpose
Confirm that the API works against a real PostgreSQL database, that both applications start, and that the web app reaches the API.

Complete the build instructions first, including the database and `code/api/.env`.

## Scenario 1: API against PostgreSQL

```bash
cd code/api
npm run test:integration
```

**This empties the schema named in `TEST_DATABASE_URL`.** The test refuses to run against `public`.

It takes a course from creation to certificate and checks:

- Administrator, instructor and learner sign-in
- Staff account creation and deactivation, which ends the user's session
- Lessons: add, reorder, remove
- Quiz create and update, with no answer key sent to the learner
- Publishing, repeat enrollment, lesson completion, quiz attempt
- Certificate issue, PDF download and the progress report
- Certificate kept after the course is removed

**Expected:** all tests pass.

## Scenario 2: Both applications running together

This starts the built API and the web server, then signs in through the web app's `/api` proxy. Run it from the repository root.

```bash
set -euo pipefail

export ADMIN_NAME="Portal Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="password123"
(cd code/api && npm run admin:create)

(cd code/api && exec node dist/src/server.js) > api.log 2>&1 &
API_PID=$!
(cd code/web && exec node_modules/.bin/vite) > web.log 2>&1 &
WEB_PID=$!
trap 'kill $API_PID $WEB_PID 2>/dev/null || true' EXIT

WEB=http://localhost:5173
curl -sf --retry 30 --retry-delay 1 --retry-all-errors "$WEB/api/health"
curl -sf --retry 30 --retry-delay 1 --retry-all-errors "$WEB/" > /dev/null

# Primary flow: sign in, then read the session
curl -sf -c admin.txt -H "Origin: $WEB" -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" \
  "$WEB/api/auth/login"
curl -sf -b admin.txt "$WEB/api/auth/me"
curl -sf -b admin.txt "$WEB/api/admin/users"
curl -sf -b admin.txt "$WEB/api/manage/courses"
```

**Expected:** every request succeeds, the sign-in response has `"role":"ADMIN"`, and `api.log` shows no errors.

The script expects the administrator password above. If the database already has a different administrator, start from an empty database.

## Scenario 3: Role flows in the browser

With both applications running, check each flow at `http://localhost:5173`.

| Role | Flow | Expected |
|---|---|---|
| Administrator | Create an instructor, edit a user, deactivate a test user | Deactivated user cannot sign in |
| Instructor | Create a course, add a lesson and quiz, publish | Course appears in the catalog |
| Learner | Register, enroll, complete lessons, fail then pass the quiz | Certificate issued only after the pass, and downloads |
| Instructor | Open learner progress | Shows the learner as completed |
| Administrator | Unpublish, then remove the course | Learner keeps the certificate |
| Any | Open another role's page by address | Access is refused |

Also check the screens at desktop width (1440 px) and mobile width (375 px), including loading, empty and error states.

## Cleanup

```bash
rm -f admin.txt api.log web.log
docker compose -f code/docker-compose.yml down -v   # deletes local data
```
