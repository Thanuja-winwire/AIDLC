# SkillTrack Verification Report (Version 2)

## Result
**Automated tests and builds passed on the first run.** All 186 tests passed, both apps build, both integration steps passed and SonarQube reports no must-fix finding. Some checks were not run (see "Not verified"), and parts of the new web screens have no tests.

| Check | Result |
|---|---|
| API compile check | Passed |
| API unit tests | 122 of 122 passed |
| Web typecheck and production build | Passed |
| Web unit tests | 64 of 64 passed |
| Integration scenarios (both apps running) | Passed |
| Upgrade of a version 1 database | Passed |
| Line coverage, API | 96.5% (1163 of 1205) |
| Line coverage, web | 91.8% (2090 of 2277) |
| SonarQube quality gate (report only) | OK |
| SonarQube findings (report only) | 1 medium, 0 must-fix: verdict PASS |
| Browser click-through | **Not run** |
| Visual check of screens | **Not run** |
| Performance check | **Not run** |

- Pipeline run: https://github.com/Thanuja-winwire/AIDLC/actions/runs/52716124100
- SonarQube dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-skill-track-a26744d0&branch=master

## Fixes made during Verify
None were needed for version 2. No application code or test was changed.

The test corrections made while verifying version 1 are carried into the version 2 code, and those tests pass.

## Integration scenarios
Calls went through the web dev server's `/api` proxy against a seeded database:
- Sign-in for all three roles, with the expected demo job roles.
- Skill gaps on the demo data: own report, team overview, organisation overview and one person's report.
- Assigning a suggested program from a gap, rejection of a second assignment, and the gap closing once the skill is recorded.
- Job role create, change, list, assign, clear and delete, including duplicate names and refusal to delete a role or skill in use.
- The version 1 features: departments, skills, programs, employees, own skills, team assignment and training progress.
- Access denials for wrong role, non-report, missing token and deactivated account.

## Upgrade check
Version 1 was run to create a database with demo data, then version 2 was started on it.
- The demo employee's skills and training assignments were unchanged.
- No existing user had a job role.
- A new job role could be created and given to a user.

The check used demo data, not a copy of your own database. Back up your database before upgrading.

## Web and API paths
The job role and skill gap paths used by the web app were compared with the API routes by reading the code, and they match.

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
| US-11 Skills catalog | Partial | Yes (API stubbed) | Partial (no rename) |
| US-12 Programs | Yes | Yes | Partial (create and list) |
| US-13 My skill gaps | Yes | Yes | Yes |
| US-14 Team gaps | Yes | Yes | Yes |
| US-15 Assign suggested program | Yes | Yes | Yes |
| US-16 Job roles | Yes | Yes | Yes |
| US-17 Assign job roles | Yes | Yes | Yes |
| US-18 Organisation gaps | Yes | **Partial** | Yes |

## Gaps
- **Organisation gap pages:** the two page files have 13.3% and 9.1% line coverage. The shared overview and report views they use are tested.
- **Skill gaps layout and view tabs:** 6.3% line coverage.
- **Menu link and access restrictions:** no web test covers the "Skill gaps" menu link or who can open the Team and Organisation gap pages. The API's restrictions are tested.
- **Skills catalog service:** 81.1% covered, the lowest in the API. Renaming a skill is not run against the real API by any check.
- **App entry file** (`main.tsx`): not covered.

## SonarQube findings
The one remaining finding is the default demo password in the API settings. The other four findings from version 1, including the high one, are no longer reported. Details are in `sonar/sonar-summary-2.md`.

## Not verified
- The click-through in a real browser.
- Appearance, responsiveness and visual states of the screens. No version 2 screen has been looked at.
- The light performance check (about 10 users, responses under 500 ms).

Do the first two before releasing to users, starting with the three Skill gaps views.
