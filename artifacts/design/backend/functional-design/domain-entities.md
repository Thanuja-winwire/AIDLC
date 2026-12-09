# Domain Entities — Backend

Builds on the data model in `code-map.md`. Changes from the plan answers are marked **(delta)**.

## Entities
| Entity | Key fields | Relationships / constraints |
|---|---|---|
| User | id, email (unique, stored lower-case), full_name (1-100), password_hash, role (learner/instructor/admin), is_active, created_at | Instructor owns many Courses; Learner has many Enrollments |
| Course | id, title, description, instructor_id, is_published, created_at, updated_at | Has many Lessons, at most one Assessment, many Enrollments. Deleting cascades all of these |
| Lesson | id, course_id, title, content (plain text), external_url (optional), position | position is 1..n, contiguous, unique within a course |
| Enrollment | id, user_id, course_id, enrolled_at, **is_active (delta, default true)** | UNIQUE(user_id, course_id). Unenroll sets is_active=false and keeps the row |
| LessonProgress | id, enrollment_id, lesson_id, completed_at | UNIQUE(enrollment_id, lesson_id). Deleted when its lesson is deleted |
| Assessment | id, course_id (unique), title, pass_mark (0-100, default 70) | Has many Questions. Replacing it removes old questions and options, not attempts |
| Question | id, assessment_id, text, position | Has 2 or more Options, exactly one with is_correct |
| Option | id, question_id, text, is_correct | is_correct is never sent to learners |
| Attempt | id, enrollment_id, score (0-100), passed, answers_json, created_at | Immutable after creation. Keeps its stored score and passed flag when the assessment is replaced |
| Certificate | id, enrollment_id (nullable), user_id, learner_name, course_title, certificate_code (unique), issued_at | One per enrollment. Survives course deletion because the name and title are copied |

## Delta: soft unenroll
The plan answer for Q3 says progress and attempts are kept and restored when a learner re-enrolls. A hard delete of the enrollment row would cascade away that data. So unenroll becomes a soft state change: `enrollments.is_active` is added. The `DELETE /enrollments/{course_id}` endpoint keeps the same contract (204). Build must add the column. Course deletion still hard-deletes enrollments, and certificates survive via the copied fields.

## Derived values (not stored)
- completed_lessons = count of LessonProgress rows for the enrollment whose lesson still exists
- total_lessons = count of the course's current lessons
- percent_complete = floor(completed / total x 100), 0 when total is 0
- assessment_status = none (no assessment) / not_taken / failed / passed (any passing attempt)
- best_score = max Attempt.score, latest_score = most recent Attempt.score
