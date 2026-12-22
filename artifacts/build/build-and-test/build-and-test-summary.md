# Build and Test Summary

## Status

**Nothing has been installed, compiled, started, tested or viewed on screen.** These are instructions; results are recorded in Verify.

| Check | Instructions | Status |
|---|---|---|
| Type check and build, both units | Build | Not run |
| Migration matches data model | Build, step 3 | Not run |
| Unit tests, both units | Unit test | Not run |
| API against PostgreSQL | Integration, scenario 1 | Not run |
| Both applications together | Integration, scenario 2 | Not run |
| Role flows and screen appearance | Integration, scenario 3 | Not run, manual |
| Response times | Performance | Not run |

## Order for Verify

1. Start PostgreSQL.
2. Type check and build both units.
3. Apply migrations and check them against the data model.
4. Run unit tests with coverage.
5. Run the API integration test.
6. Start both applications and sign in through the web app.

Any failure in steps 1 to 6 means the portal is not ready for release.

## Dependency Check

Run in `code/api` and `code/web` and review the findings:

```bash
npm audit --omit=dev
```

## Risks to Watch

- Hand-written migration.
- Dependency versions are ranges with no lock file.
- Instructor course list and learner progress screens have no tests of their own.
- Certificate PDFs display Latin characters only.
- A certificate earned because a lesson or quiz was removed does not appear in the progress report until that learner next visits.

## Ready for Verification
Yes. The code and instructions are written; correctness is not yet proven.
