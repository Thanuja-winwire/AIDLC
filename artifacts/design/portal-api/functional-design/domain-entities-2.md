# Domain Entities: Portal API (Version 2)

Technology-neutral model. API data types are defined in the endpoint contract in `app-architecture-2.md`. Rule numbers refer to `business-rules-2.md`.

Version 2 adds two items that are not stored (Verified Certificate and Lookup Record). No stored entity or attribute changes.

## Entities

Every entity has a string `id`.

| Entity | Attributes | Constraints |
|---|---|---|
| User | name, email, passwordHash, role, active, createdAt | email unique, stored in lower case; role never changes |
| Session | tokenHash, userId, createdAt, expiresAt | tokenHash unique |
| Course | instructorId, title, description, published, removedAt, createdAt | starts unpublished; removedAt marks soft deletion |
| Lesson | courseId, title, content, videoUrl (optional), position, removedAt | current lessons are numbered 1 to n |
| Quiz | courseId, title, passMark, createdAt, removedAt | passMark 1 to 100 |
| Question | quizId, text, position | 1 to 50 per quiz |
| Option | questionId, text, isCorrect, position | 2 to 6 per question, exactly one correct |
| Enrollment | learnerId, courseId, enrolledAt | unique on learner and course |
| LessonCompletion | learnerId, lessonId, completedAt | unique on learner and lesson |
| QuizAttempt | learnerId, quizId, scorePercent, passed, submittedAt | never changed once stored |
| Certificate | learnerId, courseId, number, learnerName, courseTitle, completedAt | unique on learner and course; number unique; never changed |

## Certificate Number
The certificate number is the public certificate ID. Its form is `MLP-<year>-<code>`:

| Part | Value |
|---|---|
| `year` | Four digits, the year of issue |
| `code` | 8 random characters from `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` (no 0, 1, I or O) |

Numbers are stored in upper case. Version 1 certificates already have this form.

## Items Not Stored (new)

| Item | Attributes | Notes |
|---|---|---|
| Verified Certificate | number, learnerName, courseTitle, completedAt | The only certificate data a visitor receives (BR-46). Read from the Certificate. |
| Lookup Record | client address, times of recent allowed lookups | Held in memory for the lookup limit (BR-49 to BR-52). Lost on restart. |

A Visitor has no account and no entity.

## Relationships

| From | To | Cardinality |
|---|---|---|
| User (instructor) | Course | one to many |
| User | Session | one to many |
| Course | Lesson, Quiz | one to many |
| Quiz | Question | one to many |
| Question | Option | one to many |
| User (learner) and Course | Enrollment | many to many |
| User (learner) and Lesson | LessonCompletion | many to many |
| User (learner) and Quiz | QuizAttempt | one to many per pair |
| User (learner) and Course | Certificate | at most one per pair |

## Lifecycles

- **User**: active, then deactivated. There is no reactivation.
- **Course**: unpublished and published, in either direction, then removed. Removal is final.
- **Lesson and Quiz**: current, then removed. Removed items keep their completions and attempts.
- **Question and Option**: replaced as a set, with new ids, whenever the quiz is saved. Attempts hold only the result, so they are unaffected.
- **Certificate**: issued, and then stays valid. There is no revocation.
- **Lookup Record**: created by an address's first lookup, and discarded once all its times are older than the limit period.

## Derived Values (not stored)

| Value | Definition |
|---|---|
| lessonCount, quizCount | Current lessons and quizzes in the course |
| completedLessons | Current lessons the learner has completed |
| passedQuizzes | Current quizzes with at least one passing attempt |
| percent | `floor(completedLessons * 100 / totalLessons)`, or 0 with no lessons |
| completed | The learner holds a certificate for the course |
| bestScore | Highest scorePercent of the learner's attempts, or null |
| enrolled | An enrollment exists for the learner and course |
