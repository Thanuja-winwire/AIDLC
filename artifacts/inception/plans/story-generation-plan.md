# Story Generation Plan

## Story Breakdown Options

| Approach | Benefit | Trade-off |
|---|---|---|
| Role and journey based | Follows how each role actually uses the portal | Shared items such as sign-in need their own group |
| Feature based | Maps closely to the requirements | User journeys are harder to see |
| Epics with sub-stories | Gives a clear hierarchy | More overhead for a project of this size |

## Execution Checklist
- [ ] Generate `personas.md` with one persona for each role, including goals and characteristics
- [ ] Generate `stories.md` using the chosen breakdown approach, covering FR-01 to FR-13
- [ ] Use the heading format `### US-<n>: <short action title> (<FR ids>)`, with no persona names in titles
- [ ] Write each story as "As a <role>, I want <action>, so that <benefit>"
- [ ] Add testable acceptance criteria to each story, including access control and failure cases
- [ ] Map personas to their stories
- [ ] Check that stories are Independent, Negotiable, Valuable, Estimable, Small and Testable

## Questions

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
