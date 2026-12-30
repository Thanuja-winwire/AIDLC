# SkillTrack Services — Version 2

## Service rules

- Routes handle HTTP only: parse input, apply the access-role guard, call a service, shape the response.
- Services own business rules and database access, and commit one transaction per action.
- Services raise domain errors (not found, forbidden, conflict, invalid). One error handler maps them to HTTP.

## Service definitions

| Service | Responsibility | Uses |
|---|---|---|
| `AuthService` | Sign-in and token resolution | `User` |
| `EmployeeService` | Account lifecycle, access role, department, manager and job role | `User`, `Department`, `JobRole`, `UserJobRole` |
| `DepartmentService` | Department CRUD and deletion guard | `Department`, `User` |
| `SkillService` | Catalog CRUD and in-use guard | `Skill`, `UserSkill`, `ProgramSkill`, `JobRoleSkill` |
| `ProfileService` | Own skill profile | `UserSkill`, `Skill` |
| `ProgramService` | Program CRUD, retire or delete | `TrainingProgram`, `ProgramSkill`, `Assignment` |
| `AssignmentService` | Create assignments, change status, summarise | `Assignment`, `TrainingProgram` |
| `TeamService` | Team scoping and member overview | `User`, `ProfileService`, `AssignmentService` |
| `JobRoleService` *(new)* | Job role CRUD, required skills, deletion guard | `JobRole`, `JobRoleSkill`, `UserJobRole`, `Skill` |
| `SkillGapService` *(new)* | Gap calculation, suggestions and summaries. Changes nothing | `User`, `UserJobRole`, `JobRoleSkill`, `UserSkill`, `TrainingProgram`, `Assignment`, `TeamService` |

## Orchestration

**Sign-in**: `AuthService` checks the password hash and active flag, then returns a token and the user.

**Every protected request**: the token is verified, then the user is loaded from the database. Active state and access role come from that record, so deactivation and role changes apply immediately. The access-role claim in the token is not trusted for authorization.

**Assign training**: `TeamService.get_report` confirms the employee is an active direct report, then `AssignmentService.create_assignment` checks the program is active and not already assigned. The skill gap dashboard uses this same path.

**Member review**: `TeamService` confirms team scope, then combines the profile, assignments and summary.

**Manager change**: `EmployeeService` updates `manager_id`. Team scope is read live, so visibility moves to the new manager at once, including on the dashboard. Existing assignments stay with the employee.

**Job role change**: `EmployeeService` sets, replaces or removes the user's job role. Access role, skills and assignments are not touched.

**View gaps**:

1. `SkillGapService` settles who is in scope: the signed-in user; one direct report (through `TeamService.get_report`); all active direct reports; or active users across the organisation.
2. It loads job roles, required skills and profile levels for those people in one batch, not one query per person.
3. One calculation compares them, so all views agree.
4. For a person report, it adds active programs linked to each gap and that person's assignment status.
5. For an overview, it totals only the people whose state is `compared`.

Results are calculated on every request, so changes show the next time the dashboard loads.
