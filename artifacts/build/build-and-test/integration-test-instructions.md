# Integration Test Instructions

## Purpose

Prove that the two units work together when really running. The unit tests do not start either server.

## Setup

Build both units, then start both from the repository root. Needs `curl` and `jq`.

```bash
(cd code/backend && npm start > /tmp/api.log 2>&1) &
(cd code/frontend && npm run dev > /tmp/web.log 2>&1) &
for i in $(seq 1 60); do
  [ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:5173/api/auth/me)" = "401" ] && break
  sleep 1
done
```

## Scenarios

All requests go through the web app's address, so they also test the `/api` forwarding. Save the script to a temporary file and run it with `bash`. Any unexpected status or value stops it with a non-zero exit code.

```bash
set -euo pipefail
BASE=http://localhost:5173
ORIGIN=http://localhost:5173
TMP=$(mktemp -d)
RUN=$(date +%s)

# req USER METHOD PATH EXPECTED_STATUS [JSON_BODY]
req() {
  local args=(-s -o "$TMP/body" -w '%{http_code}' -X "$2" -H "Origin: $ORIGIN"
              -b "$TMP/$1.jar" -c "$TMP/$1.jar")
  [ $# -ge 5 ] && args+=(-H 'Content-Type: application/json' -d "$5")
  local status
  status=$(curl "${args[@]}" "$BASE$3")
  if [ "$status" != "$4" ]; then
    echo "FAIL $2 $3: expected $4, got $status: $(cat "$TMP/body")" >&2
    return 1
  fi
  cat "$TMP/body"
}
check() { echo "$1" | jq -e "$2" > /dev/null || { echo "FAIL check: $2" >&2; exit 1; }; }

# 1. Accounts
CREDS="{\"email\":\"a$RUN@example.com\",\"password\":\"correct-horse\"}"
req a POST /api/auth/register 201 "$CREDS" > /dev/null
req a POST /api/auth/register 409 "$CREDS" > /dev/null
req a POST /api/auth/login 200 "$CREDS" > /dev/null

# 2. Record and compare
D=$(req a POST /api/decisions 201 '{"title":"Choose a laptop"}')
ID=$(echo "$D" | jq -r .decision.id)
D=$(req a POST /api/decisions/$ID/options 201 '{"name":"Laptop A"}')
OPT=$(echo "$D" | jq -r '.decision.options[-1].id')
req a POST /api/decisions/$ID/options/$OPT/points 201 '{"type":"pro","text":"Light"}' > /dev/null
req a POST /api/decisions/$ID/options/$OPT/points 201 '{"type":"con","text":"Costly"}' > /dev/null
D=$(req a POST /api/decisions/$ID/criteria 201 '{"name":"Cost","weight":5}')
CRIT=$(echo "$D" | jq -r '.decision.criteria[-1].id')
D=$(req a PUT /api/decisions/$ID/options/$OPT/ratings/$CRIT 200 '{"value":4}')
check "$D" '.decision.options[0] | .total == 20 and .percentage == 80 and .complete and .isHighest'

# 3. Decide, reopen, decide again, review
FINAL="{\"optionId\":\"$OPT\",\"rationale\":\"Best fit\",\"reviewDate\":\"$(date +%F)\"}"
D=$(req a POST /api/decisions/$ID/final 200 "$FINAL")
check "$D" '.decision.status == "decided" and .decision.reviewState == "due"'
req a POST /api/decisions/$ID/final 409 "$FINAL" > /dev/null
req a POST /api/decisions/$ID/reopen 200 > /dev/null
req a POST /api/decisions/$ID/final 200 "$FINAL" > /dev/null
D=$(req a POST /api/decisions/$ID/review 200 '{"outcome":"Works well","successRating":4}')
check "$D" '.decision.status == "reviewed" and (.decision.final.snapshot.options | length) == 1'
req a POST /api/decisions/$ID/reopen 409 > /dev/null

# 4. Data isolation and origin check
req b POST /api/auth/register 201 "{\"email\":\"b$RUN@example.com\",\"password\":\"correct-horse\"}" > /dev/null
req b GET /api/decisions/$ID 404 > /dev/null
req b DELETE /api/decisions/$ID 404 > /dev/null
check "$(req b GET /api/decisions 200)" '.decisions | length == 0'
ORIGIN=http://evil.example
req a POST /api/decisions 403 '{"title":"x"}' > /dev/null
ORIGIN=http://localhost:5173

# 5. Delete and sign out
req a DELETE /api/decisions/$ID 204 > /dev/null
req a POST /api/auth/logout 204 > /dev/null
req a GET /api/decisions 401 > /dev/null

rm -rf "$TMP"
echo "ALL INTEGRATION CHECKS PASSED"
```

## Data survives a restart (manual)

Register and create a decision, stop the API, start it again, and confirm the decision is still listed.

## Screen check (not covered by the script)

The screens have never been rendered. In a browser at `http://localhost:5173`, at desktop width and at about 375 px wide:

1. Visit sign-in, register, the decision list (empty and filled) and all four tabs of a decision.
2. Complete the flow from creating a decision to recording its outcome.
3. Confirm that styling is applied, nothing overflows, loading, empty and error states are readable, and forms work with the keyboard.

Capture screenshots. Until this is done, the look and layout of the web app are unverified.

## Cleanup

Stop both servers. To remove test data, delete `code/backend/prisma/dev.db` only if it holds nothing you want to keep, then run `npm run setup` again.
