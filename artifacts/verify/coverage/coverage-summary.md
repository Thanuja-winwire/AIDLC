# Coverage Summary (Version 1)

Unit test coverage from run 51008455481. Full data is in `coverage.json`, `api/lcov.info` and `web/lcov.info`. No HTML or XML report was produced.

| Application | Lines | Branches | Functions |
|---|---|---|---|
| API | 952 / 1496 (63.6%) | 214 / 240 (89.2%) | 96 / 121 (79.3%) |
| Web | 1879 / 2445 (76.9%) | 310 / 395 (78.5%) | 108 / 167 (64.7%) |

## Lowest line coverage

| File | Lines |
|---|---|
| web `instructor/TeachPage.tsx` | 1.6% |
| web `instructor/ProgressPage.tsx` | 2.2% |
| web `learner/MyCoursesPage.tsx` | 3.4% |
| web `learner/CatalogPage.tsx` | 23.9% |
| api `server.ts` | 0% |
| api database repositories | 3.6% to 25% |
| api `config.ts` | 13.6% |

The API repositories are replaced by in-memory fakes in unit tests. The integration test uses the real ones, but its coverage is not measured.
