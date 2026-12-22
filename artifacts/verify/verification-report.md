# Verification Report: Meridian Learning Portal (Version 1)

## Verdict

**The automated checks pass.** All 87 tests passed, with no failures, errors or skips. Manual, visual, performance and dependency checks have **not** been run, so release readiness is not fully established.

- Passing run: [51008455481](https://github.com/Thanuja-winwire/AIDLC/actions/runs/51008455481)
- First run (failed): [51007842960](https://github.com/Thanuja-winwire/AIDLC/actions/runs/51007842960)

## Checks in the passing run

| Check | Result |
|---|---|
| Install, both applications | Passed |
| Type check and build, both applications | Passed |
| Migration applies to PostgreSQL 16 and matches the data model | Passed |
| Unit tests, API (62) and web (24) | Passed |
| API integration test against PostgreSQL (1) | Passed |
| Sign-in smoke test, both applications together | Passed |
| SonarQube scan (report only) | 0 issues (must fix: 0), verdict PASS, quality gate OK |

The smoke test creates the first administrator, then signs in through the web development server and reads the session, user list and course list.

SonarQube dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-lms-meridian-c8960aa8&branch=master (analysed 2026-12-22T08:17:32+0000; coverage 73.1%, duplicated lines 4.9%, 5415 lines of code).

## Defect found and fixed

| Item | Detail |
|---|---|
| Symptom | Submitting a quiz returned HTTP 500 (`learning.addAttempt is not a function`) |
| Impact | No learner could submit a quiz, so no course with a quiz could be completed |
| Failing tests | 3 API unit tests and the integration test |
| Cause | `quizService.ts` saved attempts through the learning repository; the method belongs to the quiz repository |
| Fix | One line in `code/api/src/features/quizzes/quizService.ts` (commit 248855d) |
| Result | The next run passed, including the API type check and build that failed in the first run |

No tests were added, removed or weakened.

## Coverage (unit tests only)

| Application | Lines | Branches | Functions |
|---|---|---|---|
| API | 63.6% | 89.2% | 79.3% |
| Web | 76.9% | 78.5% | 64.7% |
| Combined | 71.8% | 82.5% | 70.8% |

The integration test's coverage is not measured.

## Story coverage

"Unit" means the behaviour is exercised by named unit tests. It does not mean every acceptance criterion is tested.

| Story | API tests | Web tests |
|---|---|---|
| US-01 Register | Unit | Field errors |
| US-02 Sign in and out | Unit, smoke | Unit |
| US-03 Catalog and enroll | Unit | Empty catalog, enroll |
| US-04 Lessons and progress | Unit | Lesson completion; "My courses" screen untested |
| US-05 Quizzes | Unit, integration | Submit and result |
| US-06 Certificates | Unit, integration | PDF links |
| US-07 Courses and lessons | Unit | Add lesson; instructor course list untested |
| US-08 Build quizzes | Validation | Build a quiz |
| US-09 Publish | Unit | Publish rules |
| US-10 Learner progress | Unit | **No test of the progress screen** |
| US-11 Staff accounts | Unit | Refused account |
| US-12 Manage users | Unit | Deactivation |
| US-13 Oversee courses | Unit, integration | Removal confirmation |

## Gaps and risks

- **Untested screens:** learner progress (2.2% of lines), instructor course list (1.6%) and "My courses" (3.4%).
- **Database code:** the repository files have low unit coverage. The single integration test runs against the real database but does not cover every query.
- **Not run:** role walkthroughs, desktop and mobile screen appearance, the 2-second response target and `npm audit`.
- **No lock files:** a later install may resolve different dependency versions.
- **Certificate PDFs:** only Latin characters display correctly.
- **Progress report:** a certificate earned because content was removed appears only after that learner next visits.

## Recommendation

Before release, walk through each role's main flow on a running copy, check the screens on desktop and mobile, run `npm audit` and commit lock files.
