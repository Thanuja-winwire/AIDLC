# Verification Report: Meridian Learning Portal (Version 2)

## Verdict

**The automated checks pass.** All 126 tests passed, with no failures, errors or skips, including the new public certificate verification feature. Manual, visual, performance and dependency checks have **not** been run, so release readiness is not fully established.

- Passing run: [51018807931](https://github.com/Thanuja-winwire/AIDLC/actions/runs/51018807931), against `code/v2/`
- It passed on the first attempt. No code or tests were changed during version 2 verification.

## Checks in the passing run

| Check | Result |
|---|---|
| Install, both applications | Passed |
| Type check and build, both applications | Passed |
| Migration applies to PostgreSQL 16 and matches the data model | Passed |
| Unit tests, API (93) and web (32) | Passed |
| API integration test against PostgreSQL (1) | Passed |
| Smoke test, both applications together | Passed |
| SonarQube scan (report only) | 0 issues (must fix: 0), verdict PASS, quality gate OK |

The smoke test signs in as the first administrator through the web development server. It then looks up an unknown certificate ID without signing in: 10 requests return "not found" and the 11th is refused with a retry time.

The integration test verifies a real certificate without signing in, using a lower-case ID, after its course has been removed. It checks that only the four public fields are returned.

SonarQube dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-lms-meridian-c8960aa8&branch=master (analysed 2026-12-22T09:13:03+0000; coverage 75.5%, duplicated lines 4.5%, 5822 lines of code).

## Coverage (unit tests only)

| Application | Lines | Branches | Functions |
|---|---|---|---|
| API | 67.5% | 90.3% | 82.0% |
| Web | 78.4% | 79.4% | 66.9% |
| Combined | 74.3% | 83.9% | 73.3% |

The verification service, lookup route, lookup limiter and verification page each have 100% line coverage. The integration test's coverage is not measured.

## Story coverage

"Unit" means the behaviour is exercised by named unit tests. It does not mean every acceptance criterion is tested.

| Story | API tests | Web tests |
|---|---|---|
| US-01 Register | Unit | Field errors |
| US-02 Sign in and out | Unit, smoke | Unit; public page reached from sign-in |
| US-03 Catalog and enroll | Unit | Empty catalog, enroll |
| US-04 Lessons and progress | Unit | Lesson completion; "My courses" screen untested |
| US-05 Quizzes | Unit, integration | Submit and result |
| US-06 Certificates | Unit (includes verification address on PDF), integration | PDF links |
| US-07 Courses and lessons | Unit | Add lesson; instructor course list untested |
| US-08 Build quizzes | Validation | Build a quiz |
| US-09 Publish | Unit | Publish rules |
| US-10 Learner progress | Unit | **No test of the progress screen** |
| US-11 Staff accounts | Unit | Refused account |
| US-12 Manage users | Unit | Deactivation |
| US-13 Oversee courses | Unit, integration | Removal confirmation |
| US-14 Verify by ID | Unit, integration | Typed ID, empty ID, not found, failed lookup and retry |
| US-15 Direct link | Covered by the same lookup | Direct link with one lookup, then another ID |
| US-16 Limit lookups | Unit, smoke | "Try again later" message |

## Defect history

Version 1 verification found and fixed one defect: quiz submission returned HTTP 500. The version 2 tests for quiz submission and the integration test pass.

## Gaps and risks

- **Not run:** role and visitor walkthroughs, desktop and mobile screen appearance, response-time checks (including the lookup timing check) and `npm audit`.
- **Hosting:** direct links were only tried on the development server. The production web host must serve the app for `/verify/...` addresses.
- **Release settings:** `VERIFICATION_URL` and `TRUST_PROXY_HOPS` must match the hosted setup.
- **Lookup limit:** counts are held in memory, reset on restart and are not shared between API instances. A visitor who changes network address gets a new allowance.
- **Untested screens:** learner progress (2.2% of lines), instructor course list (1.6%) and "My courses" (3.4%).
- **Database code:** the repository files have low unit coverage. The single integration test does not cover every query.
- **No lock files:** a later install may resolve different dependency versions.
- **Certificate PDFs:** only Latin characters display correctly.
- **Progress report:** a certificate earned because content was removed appears only after that learner next visits.

## Recommendation

Before release, walk through each role's and the visitor's main flow on a running copy, check the screens on desktop and mobile, run `npm audit` and commit lock files.
