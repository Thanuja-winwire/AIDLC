# Functional Design Plan: skilltrack-api

## Scope

Business logic, data entities and rules for the API, covering its part of US-01 to US-12. The web app's design follows in its own plan.

## Steps

- [x] Define domain entities, relationships and constraints
- [x] Define business logic for sign-in and access checks
- [x] Define business logic for employees, departments, skills and programs
- [x] Define business logic for skill profiles, assignments, progress and team views
- [x] Define validation rules, deletion and deactivation guards, and error cases
- [x] Define demo seed data
- [x] Check every API story is covered

## Assumption

Password change and password reset are not part of this release. The API contract you approved has neither.

## Questions

Please fill in the letter after each `[Answer]:` tag.

## Question 1
A manager still has direct reports. What happens if an administrator deactivates them or changes their role to Employee?

A) Block the change until the reports are moved to another manager or unassigned (Recommended)

B) Allow it, and leave the reports with no manager

C) Allow it, but keep the old manager link until an administrator changes it

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Block the change until the reports are moved to another manager or unassigned (Recommended)

## Question 2
Can administrators change their own role?

A) No. Another administrator must do it, so there is always at least one administrator (Recommended)

B) Yes, but only if another active administrator exists

X) Other (please describe after [Answer]: tag below)

[Answer]: A) No. Another administrator must do it, so there is always at least one administrator (Recommended)

## Question 3
How can an employee change the status of assigned training?

A) Between any statuses, so mistakes can be corrected (Recommended)

B) Forward only: Not started, then In progress, then Completed

C) Freely until Completed, which is then final

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Between any statuses, so mistakes can be corrected (Recommended)

## Question 4
A program is made inactive while some employees still have it assigned. Can they keep updating their progress?

A) Yes, they can finish it. Only new assignments are blocked (Recommended)

B) No, the existing assignments become read-only

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, they can finish it. Only new assignments are blocked (Recommended)

## Question 5
What rule applies to the initial password an administrator sets for a new employee?

A) At least 8 characters (Recommended)

B) At least 8 characters, including a letter and a number

C) Any non-empty password, for demo use only

X) Other (please describe after [Answer]: tag below)

[Answer]: A) At least 8 characters (Recommended)
