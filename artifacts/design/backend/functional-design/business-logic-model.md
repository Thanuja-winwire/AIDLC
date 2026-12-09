# Business Logic Model — Backend

Technology-agnostic flows. Rule ids refer to `business-rules.md`. Each flow is owned by a feature service from the approved architecture.

## F1 Register and sign in (US-01)
1. Register: validate (BR-V1, V2), lower-case the email, reject a duplicate with 409, hash the password, store, return the public user.
2. Login: find the user by email. If missing, inactive or the password does not match, return 401 (BR-A4). Otherwise issue a signed token carrying the user id and role, and return it with the user.
3. Each request: decode the token, load the user, reject if missing or inactive (401). Role guards return 403 (BR-A2).

## F2 Catalog (US-03)
1. List: published courses, filtered by the search term (BR-E1), with instructor name, lesson count and has_assessment.
2. Detail: return the lesson outline (no content), assessment info (title, pass mark, question count) and is_enrolled, applying BR-E2.

## F3 Enrollment (US-04)
Enroll: course must be published (404 otherwise). Then one of three outcomes:
- No row exists: create one.
- An inactive row exists: reactivate it (BR-E4).
- An active row exists: return 409.

Unenroll: set is_active=false (BR-E5).

## F4 Study and progress (US-05)
1. Open course: needs an active enrollment (BR-E6). Return the lessons with their content and completed flag, plus percent_complete and assessment_status.
2. Complete lesson: the lesson must belong to a course the learner is actively enrolled in. Insert progress if it is not already there (BR-P1). Recompute the progress. Run F7. Return the progress and certificate_id.

## F5 Quiz and grading (US-06)
1. Get quiz: needs an active enrollment and an existing assessment. Return questions and options without is_correct.
2. Submit attempt: validate the answer ids (BR-V7). Count the correct options and compute the score and passed (BR-G1). Store the attempt. Run F7. Return score, passed, pass_mark, certificate_id and created_at.
3. Summary: best, latest, count and whether any attempt passed.

## F6 My courses (US-05)
For each active enrollment, compute completed and total lessons, percent, assessment_status and certificate_id.

## F7 Certificate issuance (US-07)
Input: an enrollment.
1. If a certificate already exists for it, return its id (BR-C3).
2. Evaluate the BR-C2 condition. If false, return nothing.
3. Create the certificate with the copied learner name and course title, and a unique code (BR-C4). Return its id.

Listing: certificates by user_id, newest first. PDF: the owner or an admin gets a one-page document with learner name, course title, issue date and code.

## F8 Course authoring (US-08)
- Create, update and delete a course, with an ownership check (BR-A3).
- Publish toggle with BR-L1 and BR-L2.
- Add lesson (appended), update lesson, delete lesson (renumber, drop its progress, run BR-P3).
- Reorder: validate the id set (BR-V6) and assign positions 1..n.

## F9 Assessment authoring (US-09)
Get returns the full assessment including is_correct, or 404. Put validates BR-V4 and V5, then replaces the whole assessment in one transaction: create it if missing, otherwise swap the questions and options. It keeps the assessment id and leaves attempts untouched (BR-G5).

## F10 Roster (US-10)
For an owned course, list the active enrollments with learner name and email, percent_complete, best_score or null, certificate_issued and enrolled_at.

## F11 Admin (US-11)
- Users: search by name or email and filter by role. Create, and patch name, role and active state, applying BR-AD1 to AD3.
- Courses: list all with the enrollment count. Patch title, description or published state (publishing follows BR-L1). Delete follows BR-L3.
- Totals: BR-AD5.
