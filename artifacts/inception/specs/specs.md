# Requirements Document: Decision Tracking Application

## Intent Analysis
- **User Request**: Build an application where users record important decisions, compare options, add pros and cons, assign priority scores, save final decisions, and review outcomes later.
- **Request Type**: Greenfield, new project
- **Scope Estimate**: Minimal (one web application with its API and database)
- **Complexity Estimate**: Simple
- **Workflow Type**: Simple
- **Target Completion Time**: Under 20 minutes

## Functional Requirements

### Accounts
- **FR-1**: A user can register with email and password, sign in and sign out.
- **FR-2**: Each user sees and changes only their own data.

### Decisions
- **FR-3**: A user can create, view, edit and delete decisions (title required; description optional).
- **FR-4**: A decision list shows each decision's status: **Open**, **Decided** or **Reviewed**.

### Options, pros and cons
- **FR-5**: A user can add, edit and remove options on a decision.
- **FR-6**: A user can add, edit and remove pros and cons on each option.

### Weighted scoring
- **FR-7**: A user defines criteria for each decision (for example cost or risk), each with a priority weight from 1 to 5.
- **FR-8**: A user rates every option against every criterion from 1 to 5, where 5 is always the most favourable (for example, low cost or low risk).
- **FR-9**: An option's score is the sum of weight times rating, also shown as a percentage of the maximum possible.
- **FR-10**: A comparison view shows options side by side with ratings, totals, pros and cons, and highlights the highest score. Options with missing ratings are marked incomplete and are not highlighted.

### Final decision
- **FR-11**: A user saves a final decision by choosing one option, recording an optional rationale and setting a review date. The chosen option does not have to be the highest scoring one.
- **FR-12**: The saved record preserves the options, criteria, weights and ratings as they were when the decision was made. A user can reopen a decision that has not been reviewed.

### Outcome review
- **FR-13**: Reviews that are due today or overdue are highlighted in the app.
- **FR-14**: A user records what happened, a success rating from 1 to 5 and lessons learned. The decision then becomes Reviewed.

## Non-Functional Requirements
- **Security**: Passwords are stored only as salted hashes. All data endpoints require sign-in and check ownership. Input is validated on the server.
- **Data**: Data is kept in a server database and survives restarts.
- **Performance**: Common pages load within 2 seconds under normal use.
- **Usability**: Responsive, polished interface with clear empty, loading and error states. Forms are keyboard accessible and have labels.
- **Maintainability**: Automated tests cover scoring, ownership checks and the decide-and-review flow.

## User Scenarios
1. **Decide**: Sign in, create a decision, add options with pros and cons, define weighted criteria, rate the options, compare them, and save the final choice with a review date.
2. **Review**: Sign in, see a due review highlighted, record the outcome, rating and lessons.
3. **Look back**: Open a past decision to see why the choice was made and how it turned out.

## Out of Scope
- Sharing or team collaboration
- Email or push reminders
- Social sign-in and password reset

## Assumptions (please confirm)
- "Priority scores" means the criterion weights in FR-7. Pros and cons are descriptive notes and do not change the score.
- Password reset and social sign-in can be left out of the first version.

## Technical Stack
Proposed, to be confirmed in design: React with TypeScript for the web interface, a Node.js API, and a relational database (SQLite for local use).

## Deployment & Operations
A single web application that runs locally with simple setup steps. No cloud provider has been specified.

## Success Criteria
- A user can complete the full flow from creating a decision to reviewing its outcome.
- Calculated scores match the formula in FR-9.
- No user can access another user's data.
