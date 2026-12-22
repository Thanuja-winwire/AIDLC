# Functional Design Plan: portal-api (Version 2)

Unit: Portal API. Covers US-01 to US-16 (server side). Builds on the version 2 application architecture.

Version 2 adds public certificate verification (US-14 to US-16) and the verification address on new PDF downloads (US-06). The version 1 design otherwise stays as it is.

## Plan

### Version 1 (carried over)
- [x] Define domain entities and relationships (`domain-entities-2.md`)
- [x] Define business rules and validation (`business-rules-2.md`)
- [x] Define workflows for progress, grading and certificates (`business-logic-model-2.md`)
- [x] Define error handling for edge cases

### Version 2
- [x] Define the data a public lookup may return
- [x] Define certificate ID matching and lookup limit rules
- [x] Define the lookup workflow and the PDF verification address
- [x] Define error handling for unknown, badly formed and over-limit lookups

## Questions

Questions 1 to 4 keep your version 1 answers. Please fill in the `[Answer]:` tags for questions 5 and 6.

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

## Question 5
How many certificate lookups can one visitor address make before being asked to try again later? People in the same office may share an address.

A) 10 per minute (Recommended)

B) 30 per minute, for organisations that check many certificates at once

C) 20 per 15 minutes, a stricter limit against guessing

X) Other (please describe after [Answer]: tag below)

[Answer]: A) 10 per minute (Recommended)

## Question 6
A visitor types a certificate ID in lower case or with spaces before or after it. Should it still be found?

A) Yes, ignore letter case and surrounding spaces (Recommended)

B) No, it must be typed exactly as printed

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, ignore letter case and surrounding spaces (Recommended)
