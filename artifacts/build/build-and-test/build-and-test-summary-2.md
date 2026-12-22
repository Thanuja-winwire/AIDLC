# Build and Test Summary (Version 2)

## Status

**Version 2 has not been installed, compiled, started, tested or viewed on screen.** These are instructions; results are recorded in Verify.

| Check | Instructions | Status |
|---|---|---|
| Type check and build, both units | Build | Not run |
| Migration matches data model | Build, step 3 | Not run |
| Unit tests, both units | Unit test | Not run |
| API against PostgreSQL, including certificate lookup | Integration, scenario 1 | Not run |
| Both applications together, including lookup limit | Integration, scenario 2 | Not run |
| Role flows and screen appearance | Integration, scenario 3 | Not run, manual |
| Response times | Performance | Not run |

## Order for Verify

1. Point the pipeline at `code/v2/`; it currently targets the version 1 code.
2. Start PostgreSQL.
3. Type check and build both units.
4. Apply migrations and check them against the data model.
5. Run unit tests with coverage.
6. Run the API integration test.
7. Start both applications, sign in through the web app and check the public lookup and its limit.

Any failure in steps 2 to 7 means version 2 is not ready for release.

## Dependency Check

Run in `code/v2/api` and `code/v2/web` and review the findings:

```bash
npm audit --omit=dev
```

## Risks to Watch

- Hand-written migration.
- Dependency versions are ranges with no lock file.
- Instructor course list and learner progress screens have no tests of their own.
- Certificate PDFs display Latin characters only.
- A certificate earned because a lesson or quiz was removed does not appear in the progress report until that learner next visits.
- Lookup counts are held in memory, reset on restart and are not shared between API instances.
- A visitor who can change network address gets a new lookup allowance.

## For Release

- Set `VERIFICATION_URL` to the hosted `/verify` page.
- Set `TRUST_PROXY_HOPS` to the number of proxies in front of the API.
- Serve the web app for any `/verify/...` address, so direct links and reloads work.

## Ready for Verification
Yes. The code and instructions are written; correctness is not yet proven.
