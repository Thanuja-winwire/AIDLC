# Functional Design Plan — frontend

Scope: component hierarchy, state, flows and validation for the React web app (US-01..US-11, UI side). Styling: Tailwind, per the approved architecture.

## Steps
- [ ] Analyze unit context and stories
- [ ] Answer questions below
- [ ] Generate `business-logic-model.md` (UI flows, guards, data flow)
- [ ] Generate `business-rules.md` (form validation, role routing, state rules)
- [ ] Generate `domain-entities.md` (client-side view models)
- [ ] Generate `frontend-components.md`

## Questions

## Question 1
Where should each role land after sign-in?

A) Learner: Catalog; Instructor: My courses (authoring); Administrator: Admin dashboard

B) Everyone lands on a common home page

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Learner: Catalog; Instructor: My courses (authoring); Administrator: Admin dashboard

## Question 2
How should the lesson player present lessons?

A) One lesson at a time with previous/next, a "Mark complete" button, and a side list showing completion

B) All lessons on one scrolling page

C) Other (please describe after [Answer]: tag below)

[Answer]: A) One lesson at a time with previous/next, a "Mark complete" button, and a side list showing completion

## Question 3
How should the quiz be presented and submitted?

A) All questions on one page, radio options, submit button disabled until all are answered; result panel shows score, pass/fail, retake, and certificate link when issued

B) One question per step

C) Other (please describe after [Answer]: tag below)

[Answer]: A) All questions on one page, radio options, submit button disabled until all are answered; result panel shows score, pass/fail, retake, and certificate link when issued

## Question 4
How should the instructor edit an assessment?

A) A single editor form: add/remove questions and options, mark one correct option per question, set pass mark, save all at once

B) Separate pages for each question

C) Other (please describe after [Answer]: tag below)

[Answer]: A) A single editor form: add/remove questions and options, mark one correct option per question, set pass mark, save all at once

## Question 5
How should lesson content (text/markdown) be rendered?

A) Rendered as plain text with preserved line breaks and an optional external link button (no markdown library)

B) Full markdown rendering with a library

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Rendered as plain text with preserved line breaks and an optional external link button (no markdown library)

## Question 6
What should happen on a 401 response (expired or invalid token)?

A) Clear the token and redirect to sign-in with a short "session expired" message

B) Show an error and stay on the page

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Clear the token and redirect to sign-in with a short "session expired" message

## Question 7
Lesson reordering in the instructor editor?

A) Up/down buttons per lesson (no drag-and-drop)

B) Drag-and-drop

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Up/down buttons per lesson (no drag-and-drop)
