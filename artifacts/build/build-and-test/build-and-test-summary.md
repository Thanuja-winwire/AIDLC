# Build and Test Summary

## Status

| Check | Status |
|---|---|
| Install, type-check, build | Not run |
| Unit and API tests (backend) | Written, not run |
| Component and client tests (web app) | Written, not run |
| Integration script (both units running) | Written, not run |
| Screen check | Not done |
| Performance check | Not done |

Code has been generated for both units. Nothing has been compiled, started or rendered.

## Order to run

1. Build both units (`build-instructions.md`).
2. Run unit tests and coverage (`unit-test-instructions.md`).
3. Start both and run the integration script (`integration-test-instructions.md`).
4. Do the screen and performance checks.

## For the Verify pipeline

- Node.js 20, `npm install` (no lock file).
- The backend needs `npm run setup` before building or starting.
- Steps 1 to 3 can run unattended. The integration step also needs `curl` and `jq`.
- The screen check needs a browser and is not covered by the commands above.

## Security checks

Ownership and origin checks are in the integration script. Also run `npm audit --omit=dev` in each unit and report the findings.

## Ready for verification

Yes, the instructions are in place. Whether the application works is not yet known.
