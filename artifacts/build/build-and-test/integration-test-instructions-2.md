# Integration Test Instructions (Version 2)

## Purpose
Confirm that the API works against a real PostgreSQL database, that both applications start, and that the web app reaches the API, including the public certificate lookup.

Complete the build instructions first, including the database and `code/v2/api/.env`.

## Scenario 1: API against PostgreSQL

```bash
cd code/v2/api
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
- Lookup without a session, in lower case, after the course is removed, returning only the four public fields
- An unknown certificate ID gives 404

**Expected:** all tests pass.

## Scenario 2: Both applications running together

This starts the built API and the web server, signs in through the web app's `/api` proxy, then checks the public lookup and its limit. Run it from the repository root.

```bash
set -euo pipefail

export ADMIN_NAME="Portal Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="password123"
(cd code/v2/api && npm run admin:create)

(cd code/v2/api && exec node dist/src/server.js) > api.log 2>&1 &
API_PID=$!
(cd code/v2/web && exec node_modules/.bin/vite) > web.log 2>&1 &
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

# Public lookup, no session: 10 unknown IDs give 404, the 11th is limited
curl -sf "$WEB/verify/MLP-1999-22222222" > /dev/null
for i in $(seq 1 10); do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$WEB/api/verify/MLP-1999-22222222")
  [ "$code" = "404" ] || { echo "Lookup $i: expected 404, got $code"; exit 1; }
done
code=$(curl -s -D limit.txt -o /dev/null -w '%{http_code}' "$WEB/api/verify/MLP-1999-22222222")
[ "$code" = "429" ] || { echo "Expected 429, got $code"; exit 1; }
grep -i '^retry-after:' limit.txt
```

**Expected:** the script exits with code 0, the sign-in response has `"role":"ADMIN"`, and `api.log` shows no errors.

The script expects the administrator password above. If the database already has a different administrator, start from an empty database.

A real certificate is looked up in scenario 1 and, by hand, in scenario 3.

## Scenario 3: Role flows in the browser

Start both applications again (the script above stops them), and check each flow at `http://localhost:5173`.

| Role | Flow | Expected |
|---|---|---|
| Administrator | Create an instructor, edit a user, deactivate a test user | Deactivated user cannot sign in |
| Instructor | Create a course, add a lesson and quiz, publish | Course appears in the catalog |
| Learner | Register, enroll, complete lessons, fail then pass the quiz | Certificate issued only after the pass, and downloads |
| Learner | Open the downloaded PDF | One page, with the verification page address |
| Instructor | Open learner progress | Shows the learner as completed |
| Visitor, signed out | From the sign-in page, choose "Verify a certificate" and enter the ID | Shows learner name, course title, completion date and ID |
| Visitor, signed out | Open `/verify/<certificate ID>` and reload | Result shows directly |
| Visitor, signed out | Enter an unknown ID, then submit an empty field | "Not found" message; nothing is sent for the empty field |
| Signed-in user | Open `/verify` | Page works and offers "Back to the portal" |
| Administrator | Unpublish, then remove the course, and deactivate the learner | Certificate still verifies |
| Any | Open another role's page by address | Access is refused |

Also check the screens, including the verification page, at desktop width (1440 px) and mobile width (375 px), with loading, empty and error states.

Locally, all visitors share one lookup limit because they arrive through the web app's proxy.

## Cleanup

```bash
rm -f admin.txt limit.txt api.log web.log
docker compose -f code/v2/docker-compose.yml down -v   # deletes local data
```
