# User Stories

Organised by user journey: access, record, compare, decide, review.

## Journey 1: Access

### US-1: Register, sign in and sign out (FR-1, FR-2)
As an individual decision maker, I want a private account, so that only I can see my decisions.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] I can register with an email and password, then sign in and sign out
- [ ] A duplicate email, invalid email or missing password shows a clear error
- [ ] Wrong sign-in details show an error that does not reveal whether the email exists
- [ ] Passwords are stored only as salted hashes
- [ ] Without signing in, I cannot reach any decision data
- [ ] I cannot view or change another user's data, even with a direct link

## Journey 2: Record

### US-2: Create and manage decisions (FR-3)
As an individual decision maker, I want to create, view, edit and delete decisions, so that each important choice is recorded in one place.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] I can create a decision with a required title and an optional description
- [ ] An empty title is rejected with a clear message
- [ ] I can view and edit a decision
- [ ] I am asked to confirm before a decision is deleted

### US-3: See my decision list (FR-4)
As an individual decision maker, I want a list of my decisions with their status, so that I know what still needs attention.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] Each decision shows its title and status: Open, Decided or Reviewed
- [ ] With no decisions yet, the list explains how to create the first one
- [ ] If the list fails to load, I see an error and can retry

### US-4: Add options with pros and cons (FR-5, FR-6)
As an individual decision maker, I want to list options with their pros and cons, so that I can think through each choice.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] I can add, edit and remove options on a decision
- [ ] I can add, edit and remove pros and cons on each option
- [ ] Empty option names, pros and cons are rejected
- [ ] Pros and cons do not change an option's score

## Journey 3: Compare

### US-5: Define weighted criteria and rate options (FR-7, FR-8)
As an individual decision maker, I want to weight my criteria and rate each option, so that what matters most counts most.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] I can add, edit and remove criteria on a decision, each with a priority weight from 1 to 5
- [ ] I can rate every option against every criterion from 1 to 5
- [ ] The screen explains that 5 is always the most favourable
- [ ] Weights and ratings outside 1 to 5 are rejected

### US-6: Compare options side by side (FR-9, FR-10)
As an individual decision maker, I want to compare options with their scores, so that I can see which one is strongest.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] Options appear side by side with ratings, totals, pros and cons
- [ ] Each total is the sum of weight times rating, also shown as a percentage of the maximum possible
- [ ] The highest score is highlighted, including every option that ties for it
- [ ] Options with missing ratings are marked incomplete and are not highlighted
- [ ] With no options or criteria, the view explains what to add

## Journey 4: Decide

### US-7: Save my final decision (FR-11, FR-12)
As an individual decision maker, I want to save my chosen option with a rationale and review date, so that I have a record of what I decided and why.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] I choose one option, which need not be the highest scoring, and set a review date
- [ ] The rationale is optional
- [ ] Saving without an option or review date shows a clear error
- [ ] The record preserves the options, criteria, weights and ratings as they were
- [ ] The status changes to Decided

### US-8: Reopen a decision (FR-12)
As an individual decision maker, I want to reopen a decision I have not reviewed, so that I can change it when circumstances change.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] A Decided decision can be reopened and returns to Open
- [ ] A Reviewed decision cannot be reopened

## Journey 5: Review

### US-9: Notice reviews that are due (FR-13)
As an individual decision maker, I want due and overdue reviews highlighted, so that I remember to check outcomes.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] Decided decisions with a review date of today or earlier are highlighted
- [ ] Overdue reviews are distinguishable from those due today
- [ ] Open and Reviewed decisions are never highlighted as due

### US-10: Record the outcome (FR-14)
As an individual decision maker, I want to record what happened and what I learned, so that I can make better choices next time.

**Persona**: Individual Decision Maker

**Acceptance criteria**
- [ ] For a Decided decision, I can record what happened, a success rating from 1 to 5 and lessons learned
- [ ] A missing outcome description or an invalid rating shows a clear error
- [ ] The status changes to Reviewed
- [ ] I can later open the decision and see both the original choice and its outcome

## Requirement Coverage

| Requirement | Story |
|---|---|
| FR-1, FR-2 | US-1 |
| FR-3 | US-2 |
| FR-4 | US-3 |
| FR-5, FR-6 | US-4 |
| FR-7, FR-8 | US-5 |
| FR-9, FR-10 | US-6 |
| FR-11 | US-7 |
| FR-12 | US-7, US-8 |
| FR-13 | US-9 |
| FR-14 | US-10 |
