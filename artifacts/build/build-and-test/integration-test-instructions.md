# Integration Test Instructions

Run the backend and frontend together (see build instructions), then verify:

| Scenario | Expected |
|---|---|
| Admin login via proxy | 200 and a token returned |
| Role enforcement: Customer calls an admin endpoint | 403 |
| Overlapping reservation on the same slot | Rejected with a conflict error |
| Entry, then exit | Fee computed per tariff, rounded up to the hour |
| Payment recorded for an exit | Record marked paid |
| Repeated failed logins | Rate limit or lockout applies |
| Frontend paths vs backend routes | Every frontend `/api/...` path resolves, with no 404 |
