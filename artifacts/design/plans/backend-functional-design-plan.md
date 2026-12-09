# Functional Design Plan — backend

Scope: detailed business logic, domain entities and business rules for the Backend API (US-01..US-11, API side). Builds on the approved application architecture and code map.

## Steps
- [ ] Analyze unit context and stories
- [ ] Answer questions below
- [ ] Generate `business-logic-model.md` (auth, enrollment, progress, grading, certificate issuance, admin)
- [ ] Generate `business-rules.md` (validation, ownership, RBAC, lifecycle)
- [ ] Generate `domain-entities.md` (entities, fields, relationships, constraints)

## Questions

## Question 1
How should the progress percentage be calculated?

A) round(completed lessons / total lessons x 100), 0 when the course has no lessons

B) Floor instead of round

C) Other (please describe after [Answer]: tag below)

[Answer]: B) Floor instead of round

## Question 2
What should happen to existing progress when an instructor adds or deletes lessons in a course that has enrolled learners?

A) Recompute percentage from current lessons; deleted lessons' progress is removed; an already-issued certificate stays valid

B) Block adding or deleting lessons once anyone is enrolled

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Recompute percentage from current lessons; deleted lessons' progress is removed; an already-issued certificate stays valid

## Question 3
When an enrollment is deleted (unenroll), what happens to progress and attempts?

A) Delete them with the enrollment (re-enrolling starts fresh); issued certificates remain

B) Keep them and restore on re-enrollment

C) Other (please describe after [Answer]: tag below)

[Answer]: B) Keep them and restore on re-enrollment

## Question 4
How should a quiz attempt be graded and its answers validated?

A) Score = round(correct / total questions x 100); unanswered counts as wrong; unknown question or option ids are rejected with 422; passed when score >= pass mark

B) Require every question to be answered, otherwise 422

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Score = round(correct / total questions x 100); unanswered counts as wrong; unknown question or option ids are rejected with 422; passed when score >= pass mark

## Question 5
What if an assessment is edited after learners have attempted it?

A) Replacing the assessment is allowed; old attempts keep their stored score and passed flag

B) Block edits once attempts exist

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Replacing the assessment is allowed; old attempts keep their stored score and passed flag

## Question 6
Which admin safety rules should apply to user management?

A) An admin cannot deactivate or demote themselves, nor remove the last active admin

B) No restrictions

C) Other (please describe after [Answer]: tag below)

[Answer]: A) An admin cannot deactivate or demote themselves, nor remove the last active admin

## Question 7
Can learners view or enroll in an unpublished course, and what happens to enrollments when a course is unpublished?

A) Unpublished courses are hidden from the catalog and cannot be newly enrolled in; existing enrollees keep access

B) Unpublished courses block access for everyone except the owner and admins

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Unpublished courses are hidden from the catalog and cannot be newly enrolled in; existing enrollees keep access

## Question 8
Password and registration validation rules?

A) Email format valid and case-insensitively unique; password at least 8 characters; full name 1-100 characters

B) Only email format and non-empty password

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Email format valid and case-insensitively unique; password at least 8 characters; full name 1-100 characters
