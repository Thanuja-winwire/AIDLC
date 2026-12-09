# Business Rules — Backend

## Validation (BR-V)
- BR-V1: Email must be a valid format. It is normalised to lower-case and is case-insensitively unique (409 on duplicate).
- BR-V2: Password must be at least 8 characters. Full name must be 1-100 characters after trimming. Role must be learner, instructor or admin.
- BR-V3: Course title must be 1-200 characters. Lesson title is required. external_url, when present, must start with http:// or https://.
- BR-V4: pass_mark is an integer 0-100 (default 70).
- BR-V5: Assessment needs at least 1 question. Each question needs at least 2 options and exactly one correct option, and no blank text. Violations return 422.
- BR-V6: The lesson order list must contain exactly the course's lesson ids with no extras or duplicates, otherwise 422.
- BR-V7: Attempt answers are `{question_id: option_id}`. An unknown question id, or an option that does not belong to that question, returns 422. Unanswered questions are allowed and count as wrong.

## Authentication and RBAC (BR-A)
- BR-A1: Missing or invalid token returns 401. A deactivated user's token returns 401.
- BR-A2: Wrong role returns 403. `/instructor/*` needs the instructor role, `/admin/*` needs the admin role.
- BR-A3: An instructor can act only on their own courses and lessons. Another instructor gets 403. Admin course endpoints bypass ownership.
- BR-A4: Login failure for a wrong password, an unknown email or an inactive account returns 401 with the same generic message.
- BR-A5: Self-registration with any role is allowed (accepted risk in the spec).

## Catalog and enrollment (BR-E)
- BR-E1: The catalog lists only published courses. Search is a case-insensitive match on title or description.
- BR-E2: `GET /courses/{id}` for an unpublished course returns 404 to learners, but the owner and admins can see it. Enrolled learners keep access through `/learn/courses/{id}`.
- BR-E3: Enrolling in an unpublished course returns 404. If an active enrollment exists, enrolling returns 409.
- BR-E4: If an inactive enrollment exists, enrolling reactivates it with its previous progress and attempts (201).
- BR-E5: Unenroll sets is_active=false (204). It returns 404 if there is no active enrollment. Certificates are untouched.
- BR-E6: Lesson, quiz and attempt endpoints require an active enrollment, otherwise 403.
- BR-E7: A learner's My courses list contains only active enrollments.

## Progress (BR-P)
- BR-P1: Completing a lesson is idempotent. A second call changes nothing and returns the current state.
- BR-P2: percent_complete = floor(completed / total x 100), and 0 when the course has no lessons.
- BR-P3: Adding a lesson lowers the percentage. Deleting a lesson removes its progress rows. Both recompute from the current lessons.
- BR-P4: An already-issued certificate stays valid when the percentage later drops.

## Grading (BR-G)
- BR-G1: score = round(correct / total_questions x 100). passed = score >= pass_mark.
- BR-G2: Retakes are unlimited. Every attempt is stored.
- BR-G3: The quiz endpoint never returns is_correct. The attempt response does not reveal the correct answers.
- BR-G4: A course without an assessment has no quiz (404).
- BR-G5: Replacing the assessment is always allowed. Old attempts keep their stored score and passed flag.

## Certificate issuance (BR-C)
- BR-C1: Issuance is checked after a lesson is completed and after an attempt is saved.
- BR-C2: Condition: the course has at least one lesson, all current lessons are complete, and either the course has no assessment or the learner has a passing attempt. A passing attempt from an earlier version of the assessment still counts.
- BR-C3: Idempotent. If a certificate exists for the enrollment, nothing new is created and the existing id is returned.
- BR-C4: The certificate stores learner_name, course_title, user_id and a unique code, for example `MLP-` plus 10 random uppercase alphanumeric characters.
- BR-C5: The PDF download is allowed for the owner or an admin. Anyone else gets 403.
- BR-C6: Certificates survive course deletion and learner re-enrollment.

## Course lifecycle (BR-L)
- BR-L1: A new course is unpublished. Publishing needs at least one lesson, otherwise 422.
- BR-L2: Unpublishing hides the course from the catalog and blocks new enrollments. Existing enrollees keep access.
- BR-L3: Deleting a course cascades its lessons, assessment, enrollments, progress and attempts. Certificates remain.
- BR-L4: New lessons are appended at the end. Deleting a lesson renumbers the positions of the remaining lessons.

## Admin safety (BR-AD)
- BR-AD1: An admin cannot deactivate or demote themselves. The attempt returns 409.
- BR-AD2: The last active admin cannot be deactivated or demoted. The attempt returns 409.
- BR-AD3: Admin-created users follow the same validation as registration. Duplicate email returns 409.
- BR-AD4: A deactivated user keeps their data and is blocked at login and on tokens.
- BR-AD5: The totals count users by role, courses, active enrollments and certificates.

## Errors
Every error is `{detail: string}`. Codes: 401, 403, 404, 409, 422. Validation errors are flattened to one readable string.
