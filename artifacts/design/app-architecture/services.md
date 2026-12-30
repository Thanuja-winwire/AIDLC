# SkillTrack Services

## Service rules

- Routes handle HTTP only: parse input, apply the role guard, call a service, shape the response.
- Services own business rules and database access, and commit one transaction per action.
- Services raise domain errors (not found, forbidden, conflict, invalid). One error handler maps them to HTTP.

## Service definitions

| Service | Responsibility | Uses |
|---|---|---|
| `AuthService` | Sign-in and token resolution | `User` |
| `EmployeeService` | Account lifecycle, role, department and manager | `User`, `Department` |
| `DepartmentService` | Department CRUD and deletion guard | `Department`, `User` |
| `SkillService` | Catalog CRUD and in-use guard | `Skill`, `UserSkill`, `ProgramSkill` |
| `ProfileService` | Own skill profile | `UserSkill`, `Skill` |
| `ProgramService` | Program CRUD, retire or delete | `TrainingProgram`, `ProgramSkill`, `Assignment` |
| `AssignmentService` | Create assignments, change status, summarise | `Assignment`, `TrainingProgram` |
| `TeamService` | Team scoping and member overview | `User`, `ProfileService`, `AssignmentService` |

## Orchestration

**Sign-in**: `AuthService` checks the password hash and active flag, then returns a token and the user.

**Every protected request**: the token is verified, then the user is loaded from the database. Active state and role come from that record, so deactivation and role changes apply immediately. The role claim in the token is not trusted for authorization.

**Assign training**: `TeamService.get_report` confirms the employee is an active direct report, then `AssignmentService.create_assignment` checks the program is active and not already assigned.

**Member review**: `TeamService` confirms team scope, then combines the profile, assignments and summary.

**Manager change**: `EmployeeService` updates `manager_id`. Team scope is read live, so visibility moves to the new manager at once. Existing assignments stay with the employee.
