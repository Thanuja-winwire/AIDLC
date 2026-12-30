# Business Rules: skilltrack-api

Error responses use `{detail, code}`. The status and code are shown for each rule.

## Sign-in and access

| Id | Rule | Failure |
|---|---|---|
| BR-01 | Sign-in needs a matching email (case ignored), correct password and active account. All three failures give the same response. | 401 `invalid_credentials` |
| BR-02 | Every route except health and sign-in needs a valid, unexpired token for an active user. | 401 `not_authenticated` |
| BR-03 | Role and active state are read from the database on each request. | 403 `forbidden` |
| BR-04 | Team routes are for Managers only. Admin routes are for Administrators only. | 403 `forbidden` |
| BR-05 | "My" routes act only on the signed-in user's records. Another user's assignment is treated as not found. | 404 `not_found` |
| BR-06 | A manager can reach only active users whose manager is that manager. Any other id, including an unknown one, gets the same response. | 403 `not_in_team` |
| BR-07 | Passwords are stored only as salted hashes and never returned or logged. | - |

## Employees

| Id | Rule | Failure |
|---|---|---|
| BR-08 | Email must be well formed and unique ignoring case. | 422 `invalid_input`, 409 `duplicate_email` |
| BR-09 | The initial password has at least 8 characters and at most 72 bytes. | 422 `invalid_input` |
| BR-10 | A department or manager id, when given, must exist. | 422 `unknown_department`, `invalid_manager` |
| BR-11 | A newly set manager must be an active user with the Manager role, and not the user themself. | 422 `invalid_manager` |
| BR-12 | A manager who still has direct reports cannot be deactivated or given another role. Reports must be moved or unassigned first. All reports count, active or not. | 409 `has_direct_reports` |
| BR-13 | Administrators cannot change their own role. | 409 `cannot_change_own_role` |
| BR-14 | Administrators cannot deactivate their own account. | 409 `cannot_deactivate_self` |
| BR-15 | A manager change takes effect at once. Existing assignments stay with the employee. | - |

BR-13 and BR-14 together mean an active administrator always remains.

## Departments, skills and programs

| Id | Rule | Failure |
|---|---|---|
| BR-16 | Names and titles are trimmed, must not be blank, and are unique ignoring case. A record may keep or re-case its own name. | 422 `invalid_input`, 409 `duplicate_name` |
| BR-17 | A department with any user, active or not, cannot be deleted. | 409 `in_use` |
| BR-18 | A skill used by any profile or program cannot be deleted. | 409 `in_use` |
| BR-19 | Linked skill ids must exist. Repeated ids are stored once. | 422 `unknown_skill` |
| BR-20 | A program that has ever been assigned cannot be deleted, only made inactive. | 409 `in_use` |
| BR-21 | Inactive programs are hidden from the catalog and cannot be newly assigned. They can be reactivated. | - |

## Skill profiles

| Id | Rule | Failure |
|---|---|---|
| BR-22 | A skill added to a profile must exist in the catalog. | 422 `unknown_skill` |
| BR-23 | A skill appears once per profile. | 409 `duplicate_skill` |
| BR-24 | Level must be one of the four levels. | 422 `invalid_input` |
| BR-25 | Changing or removing a skill that is not on the profile fails. | 404 `not_found` |

## Assignments and progress

| Id | Rule | Failure |
|---|---|---|
| BR-26 | Only the employee's current manager can assign to them (see BR-06). | 403 `not_in_team` |
| BR-27 | The program must exist and be active. | 404 `not_found`, 409 `program_inactive` |
| BR-28 | A program is assigned to an employee at most once, whatever its status. | 409 `already_assigned` |
| BR-29 | A new assignment starts as Not started. | - |
| BR-30 | Only the assignee can change status, between any of the three statuses. | 404 `not_found`, 422 `invalid_input` |
| BR-31 | Assignments to inactive programs can still be updated. | - |
| BR-32 | Completing a program does not change the employee's skill profile. | - |

## General

| Id | Rule | Failure |
|---|---|---|
| BR-33 | A record id that does not exist gives "not found", except where BR-06 applies. | 404 `not_found` |
| BR-34 | A rejected action changes nothing. A database uniqueness conflict is reported with the matching 409 code. | 409 |
