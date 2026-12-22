# Story Generation Plan (Version 2)

## Story Breakdown Options

| Approach | Benefit | Trade-off |
|---|---|---|
| Role and journey based | Follows how each role actually uses the portal | Shared items such as sign-in need their own group |
| Feature based | Maps closely to the requirements | User journeys are harder to see |
| Epics with sub-stories | Gives a clear hierarchy | More overhead for a project of this size |

The role and journey approach chosen for version 1 is kept. Certificate verification gets its own visitor group.

## Execution Checklist
- [x] Update `personas.md`: keep one persona for each role and add a visitor who has no account
- [x] Update `stories.md`: keep the version 1 stories and their numbers, covering FR-01 to FR-13
- [x] Add visitor stories covering FR-14 to FR-18, numbered after the last version 1 story
- [x] Update the affected version 1 stories for the public page exception (FR-05) and the address on PDF downloads (FR-19)
- [x] Use the heading format `### US-<n>: <short action title> (<FR ids>)`, with no persona names in titles
- [x] Write each story as "As a <role>, I want <action>, so that <benefit>"
- [x] Add testable acceptance criteria to each story, including access control, privacy, lookup limit and failure cases
- [x] Map personas to their stories
- [x] Check that stories are Independent, Negotiable, Valuable, Estimable, Small and Testable

## Questions

Questions 1 to 4 keep your version 1 answers. **Questions 5 and 6 are new and need your answer.**

## Question 1
How should the stories be organised?

A) By role and journey: Learner, Instructor, Administrator, plus shared sign-in (Recommended)

B) By feature: accounts, courses, quizzes, certificates, reporting

C) As epics with sub-stories

D) Other (please describe after [Answer]: tag below)

[Answer]: A) By role and journey: Learner, Instructor, Administrator, plus shared sign-in (Recommended)

## Question 2
After a learner submits a quiz, what should they see? Retakes are unlimited.

A) The score and pass or fail only (Recommended)

B) The score and which questions were wrong, without the correct answers

C) The score and the correct answers

D) Other (please describe after [Answer]: tag below)

[Answer]: A) The score and pass or fail only (Recommended)

## Question 3
An instructor adds a lesson or quiz to a course after some learners have earned its certificate. What happens to them?

A) They keep their certificate and completed status, and the new content is optional for them (Recommended)

B) They keep the certificate already earned, but their progress drops below 100% until they finish the new content

C) Their certificate is withdrawn until they finish the new content

D) Other (please describe after [Answer]: tag below)

[Answer]: A) They keep their certificate and completed status, and the new content is optional for them (Recommended)

## Question 4
What happens to learner records when an administrator removes a course?

A) The course is hidden from everyone, but progress and earned certificates are kept (Recommended)

B) The course and all its learner records, including certificates, are permanently deleted

C) Removal is blocked while any learner is enrolled, so the course can only be unpublished

D) Other (please describe after [Answer]: tag below)

[Answer]: A) The course is hidden from everyone, but progress and earned certificates are kept (Recommended)

## Question 5
How should visitors find the verification page? Direct links and the address printed on PDFs work in every option.

A) Also add a "Verify a certificate" link on the sign-in page (Recommended)

B) No link inside the portal; visitors use the printed address or a direct link

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Also add a "Verify a certificate" link on the sign-in page (Recommended)

## Question 6
Should learners be able to copy a direct verification link from their certificate screen, for example to send to an employer?

A) No, the certificate ID and the address on the PDF are enough (Recommended)

B) Yes, add a "Copy verification link" button

C) Other (please describe after [Answer]: tag below)

[Answer]: A) No, the certificate ID and the address on the PDF are enough (Recommended)
