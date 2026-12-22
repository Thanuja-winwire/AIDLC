# Functional Design Plan: portal-api

Unit: Portal API. Covers US-01 to US-13 (server side). Builds on the approved application architecture.

## Plan
- [x] Define domain entities and relationships (`domain-entities.md`)
- [x] Define business rules and validation (`business-rules.md`)
- [x] Define workflows for progress, grading and certificates (`business-logic-model.md`)
- [x] Define error handling for edge cases

## Questions

Please fill in each `[Answer]:` tag.

## Question 1
An instructor removes a lesson or quiz, and an enrolled learner has now met every remaining requirement. When is their certificate issued?

A) The next time the learner opens the course, My courses or their certificates (Recommended)

B) Immediately, for all affected learners, when the instructor saves the change

C) Only after the learner's next lesson completion or quiz attempt

X) Other (please describe after [Answer]: tag below)

[Answer]: A) The next time the learner opens the course, My courses or their certificates (Recommended)

## Question 2
An instructor edits a quiz that some learners have already passed, before those learners have earned a certificate. Does their pass still count?

A) Yes, a pass stays valid after edits (Recommended)

B) No, they must pass the edited quiz again

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, a pass stays valid after edits (Recommended)

## Question 3
What happens when someone tries to remove the only lesson of a published course?

A) Block it and ask them to unpublish the course first (Recommended)

B) Remove the lesson and unpublish the course automatically

C) Allow it, and the course stays published with no lessons

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Block it and ask them to unpublish the course first (Recommended)

## Question 4
A learner's name or a course title changes after a certificate is issued. What does the certificate show?

A) The name and title as they were when it was issued (Recommended)

B) The current name and title

X) Other (please describe after [Answer]: tag below)

[Answer]: A) The name and title as they were when it was issued (Recommended)
