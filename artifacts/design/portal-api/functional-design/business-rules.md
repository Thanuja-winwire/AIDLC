# Business Rules: Portal API

## Check Order
Each request is checked in this order, and the first failure is returned:

1. Origin, for state-changing requests: 403 `FORBIDDEN` if missing or not `WEB_ORIGIN`.
2. Session: 401 `UNAUTHENTICATED` if missing, expired or for a deactivated user.
3. Role: 403 `FORBIDDEN`.
4. Input: 400 `VALIDATION_ERROR` with `fields`, including malformed JSON.
5. Existence and ownership: 404 `NOT_FOUND`, or 403 `NOT_ENROLLED`.
6. Business rules: 409.

Public endpoints skip steps 2 and 3.

## Input Validation

Text is trimmed before checking, except passwords.

| Field | Rule |
|---|---|
| name | 1 to 100 characters |
| email | valid format, up to 254 characters, lower-cased |
| password | at least 8 characters, at most 72 bytes |
| staff role | `INSTRUCTOR` or `ADMIN` |
| course title / description | 1 to 150 / 1 to 2000 characters |
| lesson title / content | 1 to 150 / 1 to 20000 characters |
| videoUrl | null, or an `http` or `https` URL up to 2048 characters |
| quiz title | 1 to 150 characters |
| passMark | whole number 1 to 100, default 70 |
| questions | 1 to 50, text 1 to 500 characters |
| options | 2 to 6 per question, text 1 to 300 characters, exactly one correct |

Unknown request fields are ignored.

## Accounts and Sessions

| ID | Rule |
|---|---|
| BR-01 | Registration always creates an active Learner and signs them in. |
| BR-02 | A duplicate email, ignoring case, gives 409 `EMAIL_TAKEN`. |
| BR-03 | Unknown email, wrong password and deactivated account all give the same 401 `INVALID_CREDENTIALS`. A password check is run even for an unknown email. |
| BR-04 | A session expires 8 hours after sign-in. Activity does not extend it. |
| BR-05 | Sign-out deletes the current session only. |
| BR-06 | Password hashes and session tokens are never returned or logged. |

## User Administration

| ID | Rule |
|---|---|
| BR-07 | Administrators can edit any user's name and email, including their own. |
| BR-08 | Deactivating your own account gives 409 `CANNOT_DEACTIVATE_SELF`. |
| BR-09 | Deactivation ends all of that user's sessions and keeps their records. Repeating it changes nothing. |
| BR-10 | The acting administrator must still be active when the deactivation is saved, so at least one active administrator remains. |
| BR-11 | A deactivated instructor's courses stay as they are. Administrators can edit or unpublish them. |
| BR-12 | The setup script does nothing if an administrator exists. If its email belongs to another account, it fails with a clear message. |

## Courses, Lessons and Quizzes

| ID | Rule |
|---|---|
| BR-13 | Another instructor's course gives 404. A removed course gives 404 to every role on course endpoints. |
| BR-14 | Publishing needs at least one current lesson, else 409 `NO_LESSONS`. Publishing or unpublishing twice changes nothing. |
| BR-15 | Removing the only lesson of a published course gives 409 `NO_LESSONS`, asking the user to unpublish first. |
| BR-16 | Reordering must list every current lesson exactly once, else 400. |
| BR-17 | A new lesson goes last. After a removal, positions are renumbered. |
| BR-18 | A lesson or quiz must belong to the course in the path, else 404. |
| BR-19 | Edits to a published course take effect immediately. |
| BR-20 | Answer keys appear only in responses to the course owner and administrators. |

## Learning

| ID | Rule |
|---|---|
| BR-21 | The catalog lists only published courses that are not removed. |
| BR-22 | An unpublished course gives 404 to a learner who is not enrolled, on every learner endpoint. |
| BR-23 | Enrolling again returns the existing enrollment with 200. |
| BR-24 | Enrolled learners can continue an unpublished course and earn its certificate. |
| BR-25 | Lesson content and quizzes need enrollment, else 403 `NOT_ENROLLED` for a published course. |
| BR-26 | Completing a lesson again changes nothing. |

## Quiz Attempts

| ID | Rule |
|---|---|
| BR-27 | An unknown question id, or an option that does not belong to its question, gives 409 `QUIZ_CHANGED`. No attempt is stored. |
| BR-28 | Every current question needs exactly one answer. A missing or repeated answer gives 400. |
| BR-29 | `scorePercent = floor(correct * 100 / total)`. The attempt passes if `scorePercent >= passMark`. |
| BR-30 | Retakes are unlimited. |
| BR-31 | A stored pass stays valid after the quiz or its pass mark is edited. Earlier failed attempts are not regraded. |
| BR-32 | A result never says which answers were right or wrong. |

## Certificates

| ID | Rule |
|---|---|
| BR-33 | Eligible means: enrolled, course not removed, at least one current lesson, every current lesson completed and every current quiz passed. |
| BR-34 | One certificate per learner and course. It is never withdrawn or changed. |
| BR-35 | It stores the learner name, course title and date at the time of issue. |
| BR-36 | `completedAt` is the time of issue. |
| BR-37 | Content added after issue is optional. `completed` stays true even if `percent` drops below 100. |
| BR-38 | Only its owner can list or download it. Anyone else gets 404, or 403 for a non-learner role. |
| BR-39 | It remains available after the course is unpublished or removed. |

## Reporting

| ID | Rule |
|---|---|
| BR-40 | Only the owning instructor sees a course's progress report. |
| BR-41 | It includes all enrolled learners, deactivated ones too. |
| BR-42 | Reading the report never issues certificates. |
