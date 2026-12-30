# SkillTrack Verification Report (Version 1)

## Result
**Automated tests and builds passed.** All 112 tests passed and both apps build. Some checks were not run (see "Not verified"), and SonarQube reports one high-severity finding.

| Check | Result |
|---|---|
| API compile check | Passed |
| API unit tests | 70 of 70 passed |
| Web typecheck and production build | Passed |
| Web unit tests | 42 of 42 passed |
| Integration scenarios (both apps running) | Passed |
| Line coverage, API | 94.7% (834 of 881) |
| Line coverage, web | 93.3% (1546 of 1657) |
| SonarQube quality gate (report only) | OK |
| SonarQube findings (report only) | 5 issues, 1 must-fix: verdict FAIL |
| Browser click-through | **Not run** |
| Visual check of screens | **Not run** |
| Performance check | **Not run** |

- Pipeline run: https://github.com/Thanuja-winwire/AIDLC/actions/runs/52695266840
- SonarQube dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-skill-track-a26744d0&branch=master

## Fixes made during Verify
Earlier runs failed at the web unit tests, with 4 of 42 failing. Each of the 4 looked up text that appears more than once on screen (hidden button labels, or a dropdown option).

| Test | Change |
|---|---|
| Departments list | Look for the visible department name |
| Employees list | Look for the visible employee name |
| Programs delete rule | Look for the visible program title |
| My skills list | Look for the level badge |

Only the lookups in `code/web/src/pages/admin/admin.test.tsx` and `code/web/src/pages/my/my.test.tsx` changed (commit 427cd84). No application code changed, and no test was added, removed or skipped. The pipeline was also updated to print failed tests and to save web coverage when tests fail.

## Integration scenarios
Calls went through the web dev server's `/api` proxy against a seeded database:
- Sign-in for all three roles.
- Department create, rename, list, duplicate rejection, and refusal to delete one in use.
- Skill and program create and list; employee create, list and read.
- Own skill add, change, list and remove.
- Team list, assignment, duplicate rejection, member review, status changes and progress.
- Access denials for wrong role, non-report, missing token and deactivated account.

The web app's API paths were also compared with the API routes by reading the code, and they matched.

## Story coverage
This maps each story to the automated checks that exercise it. It is not a criterion-by-criterion proof.

| Story | API tests | Web tests | Integration |
|---|---|---|---|
| US-01 Sign in | Yes | Yes | Yes |
| US-02 Skills profile | Yes | Yes | Yes |
| US-03 Catalog | Yes | Yes | Yes |
| US-04 Training progress | Yes | Yes | Yes |
| US-05 Progress summary | Yes | Yes | Yes |
| US-06 View team | Yes | Yes | Yes |
| US-07 Assign training | Yes | Yes | Yes |
| US-08 Review member | Yes | Yes | Yes |
| US-09 Departments | Yes | Yes | Yes |
| US-10 Employees | Yes | Yes | Yes |
| US-11 Skills catalog | Partial | Yes (API stubbed) | Partial (create and list) |
| US-12 Programs | Yes | Yes | Partial (create and list) |

## Gaps
- **Skills catalog service:** 63.9% covered, the lowest in the API. Renaming a skill is not run against the real API by any check.
- **Programs screen:** 72.8% line coverage, the lowest screen.
- **App entry file** (`main.tsx`): not covered.

## SonarQube findings
Details are in `sonar/sonar-summary.md`. No code was changed for them.

## Not verified
- The click-through in a real browser.
- Appearance, responsiveness and visual states of the screens.
- The light performance check (about 10 users, responses under 500 ms).

Do the first two before releasing to users.
