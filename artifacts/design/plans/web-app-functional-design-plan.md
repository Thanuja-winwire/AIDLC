# Functional Design Plan: Web App

**Unit**: `web-app` (second of two)
**Stories**: US-1 to US-10

## Steps

- [ ] Define the screens, routes and component hierarchy
- [ ] Define each component's inputs and state
- [ ] Define the user flows from recording to reviewing
- [ ] Define form validation, matching the backend API's rules
- [ ] Define loading, empty, error and locked states
- [ ] Map each component to the API endpoints it uses
- [ ] Define the styling approach (Tailwind CSS)

## Questions

## Question 1
How should the page for one decision be laid out?

A) Tabs for Options, Scoring, Compare and Decide, with Review inside the Decide tab (Recommended)

B) One long page with all sections stacked

C) A step-by-step wizard with Next and Back

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Tabs for Options, Scoring, Compare and Decide, with Review inside the Decide tab (Recommended)

## Question 2
How should ratings and weights be saved?

A) Each change saves immediately, with a visible saving or error message (Recommended)

B) Changes are collected and saved with a Save button

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Each change saves immediately, with a visible saving or error message (Recommended)

## Question 3
How should the side-by-side comparison appear on a phone?

A) A table that scrolls sideways, with the criteria names kept in view (Recommended)

B) One card per option, stacked vertically

X) Other (please describe after [Answer]: tag below)

[Answer]: A) A table that scrolls sideways, with the criteria names kept in view (Recommended)
