# Performance Test Instructions

## Requirement

Common pages load within 2 seconds under normal use. This is a local, personal app, so no load or stress test is planned.

## Check

With both servers running and a signed-in account holding about 50 decisions:

1. In the browser's developer tools, reload the decision list and one decision page.
2. Record the time until the content appears. Each must be under 2 seconds.

To time the API alone, save a session cookie and time the list request:

```bash
JAR=$(mktemp)
curl -s -o /dev/null -c "$JAR" -H 'Content-Type: application/json' \
  -d "{\"email\":\"perf$(date +%s)@example.com\",\"password\":\"correct-horse\"}" \
  http://localhost:3001/api/auth/register
for i in $(seq 1 50); do
  curl -s -o /dev/null -b "$JAR" -H 'Content-Type: application/json' \
    -d "{\"title\":\"Decision $i\"}" http://localhost:3001/api/decisions
done
curl -s -o /dev/null -b "$JAR" -w '%{http_code} %{time_total}s\n' http://localhost:3001/api/decisions
rm "$JAR"
```

Expected: status 200, well under 2 seconds. This does not measure how long the page takes to draw.

## If it is too slow

Check the list query and response size first, then the browser's network panel.
