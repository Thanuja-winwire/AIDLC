# Integration Test Instructions (Version 2)

## Purpose
Check that the web app and API work together. API tests exercise routes against a real SQLite database; web tests mock the API, so the cross-unit contract is only proven by these steps.

## Setup
Use a new database so the expected gap results below hold.
```bash
(cd code/v2/api && python -m app.seed && uvicorn app.main:create_app --factory --port 8000)
(cd code/v2/web && npm run dev)
```
Run each command in its own terminal. Demo accounts use `SkillTrack123!` unless `DEMO_PASSWORD` is set.

## Test Scenarios

### Scenario 1: Contract check, web call paths against API routes
- **Steps**: list every path and method in `code/v2/web/src/api/endpoints.ts` and confirm a route is registered at exactly that path under `/api` in `code/v2/api/app/routes`. Compare field names in `types.ts` with `schemas.py`.
- **Version 2 paths**:
  - `GET /skill-gaps/me`, `/skill-gaps/team`, `/skill-gaps/team/{id}`, `/skill-gaps/organisation`, `/skill-gaps/organisation/{id}`
  - `GET` and `POST /admin/job-roles`; `PATCH` and `DELETE /admin/job-roles/{id}`
- **Expected**: every web call maps to a registered route; no field-name mismatch.

### Scenario 2: Sign in as each access role
- **Steps**: `POST /api/auth/login` with each demo account.
- **Expected**: 200 with a token; `GET /api/auth/me` returns the access role and `job_role_name` (none for the administrator, "Engineering Manager", "Software Developer").

### Scenario 3: Skill gaps on the demo data (run before any writes)

| Call | As | Expected |
|---|---|---|
| `GET /api/skill-gaps/me` | Employee | `compared`; Python met; Communication and Data Analysis are gaps, each suggesting a program with no assignment status |
| `GET /api/skill-gaps/team` | Manager | 1 person compared, 0 meeting all; most often short: Communication 1, Data Analysis 1 |
| `GET /api/skill-gaps/organisation` | Administrator | 3 people listed, 2 compared, 0 meeting all; Communication short for 2; administrator listed as `no_job_role` |

### Scenario 4: Assign from a gap, then close it
1. As manager, `GET /api/skill-gaps/team/{employeeId}`, then `POST /api/team/{employeeId}/assignments` with the program suggested for Communication.
2. Read the report again: the program shows `not_started`. Assigning it again returns 409 `already_assigned`.
3. As employee, add Communication at Intermediate. `GET /api/skill-gaps/me` shows it as met.

### Scenario 5: One real read and write per entity
- **Administrator**: create a department, skill, program and employee; list each. Create a job role with a required skill, change its minimum level, give it to the employee, clear it, delete the role.
- **Employee**: add a skill, change its level, list it; list the catalog; list own assignments and change a status.
- **Manager**: list the team; view a direct report's skills and progress.
- **Rejections**:
  - Duplicate job role name: 409 `duplicate_name`.
  - The same skill twice in a job role: 422 `invalid_input`.
  - Deleting a job role someone has, or a skill a job role requires: 409 `in_use`.
  - A rename or delete that is rejected leaves the record unchanged.
- **Denials**: an employee calling an administrator, team or organisation endpoint gets 403; a manager cannot read a non-report's gaps; an administrator cannot read the team view; a deactivated user's token is rejected and the user drops out of the gap summaries.

### Scenario 6: Upgrade a version 1 database
- **Steps**: seed and run the version 1 API, add a skill to a profile, then follow the upgrade steps in the build instructions.
- **Expected**: sign-in still works, profiles and assignments are unchanged, every user has no job role, and an administrator can create and assign one.

### Scenario 7: Browser flow
- Administrator: create a job role and assign it in the employee form.
- Manager: open "Skill gaps" (lands on Team), open a direct report, assign a suggested program.
- Employee: open "Skill gaps" (lands on My gaps, no view tabs), find the program's status, complete it in My Training.
- Administrator: open "Skill gaps" (lands on Organisation), open one person; no Assign button.
- Confirm that completing training alone does not close a gap; updating the profile level does.
- Confirm no CORS or network errors in the console and that a refresh keeps the session.

## Run Integration Tests
```bash
# Scripted API flow (curl or httpx) against http://localhost:8000/api, per Scenarios 2 to 5
curl -s -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@skilltrack.example","password":"SkillTrack123!"}'
```
- **Logs**: uvicorn terminal output and the browser console.

## Cleanup
Stop both processes; remove the local SQLite file if a clean state is wanted.
