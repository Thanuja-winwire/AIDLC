# Coverage Summary (Version 2)

Unit test coverage from run 51018807931. Full data is in `coverage.json`, `api/lcov.info` and `web/lcov.info`. No HTML or XML report was produced.

| Application | Lines | Branches | Functions |
|---|---|---|---|
| API | 1101 / 1630 (67.5%) | 271 / 300 (90.3%) | 109 / 133 (82.0%) |
| Web | 2064 / 2632 (78.4%) | 342 / 431 (79.4%) | 119 / 178 (66.9%) |

## New verification code

| File | Lines | Branches |
|---|---|---|
| api `verificationService.ts` | 100% | 100% |
| api `verificationRoutes.ts` | 100% | 100% |
| api `lookupLimiter.ts` | 100% | 94.7% |
| web `VerifyPage.tsx` | 100% | 96.2% |
| web `VerificationLayout.tsx` | 100% | 33.3% (1 of 3) |
| web `verifyApi.ts` | 77.8% | 50% (1 of 2) |

## Lowest line coverage

| File | Lines |
|---|---|
| web `instructor/TeachPage.tsx` | 1.6% |
| web `instructor/ProgressPage.tsx` | 2.2% |
| web `learner/MyCoursesPage.tsx` | 3.4% |
| web `learner/CatalogPage.tsx` | 23.9% |
| api `server.ts` | 0% |
| api database repositories | 3.6% to 25% |

The API repositories are replaced by in-memory fakes in unit tests. The integration test uses the real ones, but its coverage is not measured.
