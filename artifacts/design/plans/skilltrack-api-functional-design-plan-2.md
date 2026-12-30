# Functional Design Plan: skilltrack-api (Version 2)

## Scope

Business logic, data entities and rules for the API, covering its part of US-01 to US-18. US-01 to US-12 keep working as before. Version 2 adds job roles, job role assignment, skill gap calculation and summaries (US-13 to US-18), and extends the skill deletion guard (US-11).

## Steps

- [ ] Define domain entities, relationships and constraints, including job roles, required skills and the user's job role
- [ ] Define business logic for sign-in and access checks
- [ ] Define business logic for employees, departments, skills and programs
- [ ] Define business logic for skill profiles, assignments, progress and team views
- [ ] Define business logic for job roles and job role assignment
- [ ] Define the gap calculation, program suggestions and summaries
- [ ] Define validation rules, deletion and deactivation guards, and error cases
- [ ] Define demo seed data, including sample job roles
- [ ] Check every API story is covered

## Assumption

Password change and password reset are not part of this release.

## Decisions carried from earlier versions

| Topic | Decision |
|---|---|
| Manager with direct reports | Deactivating them or changing their role is blocked until the reports are moved or unassigned |
| Own access role | Administrators cannot change their own |
| Training status | Can change between any statuses |
| Inactive program already assigned | The employee can finish it; only new assignments are blocked |
| Initial password | At least 8 characters |

## Design choice made without a question

Listing the same skill twice in one job role is invalid input (422). A duplicate job role name is a conflict (409), like other duplicate names.

## Questions

Please fill in the letter after each `[Answer]:` tag.

## Question 1
A person has a gap, and a program linked to that skill is assigned to them but has since been made inactive. Should the dashboard show it under the gap?

A) No. List active programs only, as the requirements say (Recommended)

B) Yes, show it with its status, because they can still finish it

X) Other (please describe after [Answer]: tag below)

[Answer]: A) No. List active programs only, as the requirements say (Recommended)

## Question 2
The team and organisation summaries show which skills are most often short. How many should they list?

A) Every skill that anyone is short of, most people first, then by name (Recommended)

B) Only the top five, in the same order

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Every skill that anyone is short of, most people first, then by name (Recommended)

## Question 3
When the demo seed runs on a database upgraded from version 1, what should it do with demo accounts that already exist?

A) Give them a sample job role only if they have none, and change nothing else about the account (Recommended)

B) Leave existing accounts untouched, so only accounts created by this run get a job role

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Give them a sample job role only if they have none, and change nothing else about the account (Recommended)
