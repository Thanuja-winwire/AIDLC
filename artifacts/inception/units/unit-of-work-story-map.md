# Story to Unit Map

Each story is mapped to both units, listing what each one delivers.

| Story | `backend-api` delivers | `web-app` delivers |
|---|---|---|
| US-1: Register, sign in and sign out | Accounts, password hashing, sign-in checks, ownership checks | Register and sign-in screens, sign-out, protected pages |
| US-2: Create and manage decisions | Create, view, edit and delete with title validation | Decision form and detail screen, delete confirmation |
| US-3: See my decision list | List of the user's decisions with status | List screen with empty, loading, error and retry states |
| US-4: Add options with pros and cons | Storage and validation for options, pros and cons | Editors for options, pros and cons |
| US-5: Define criteria and rate options | Storage and 1 to 5 validation for weights and ratings | Criteria editor, rating inputs, explanation of the scale |
| US-6: Compare options side by side | Totals, percentages, ties and incomplete options | Comparison view with highlighting and empty state |
| US-7: Save my final decision | Validation, preserved record, status change to Decided | Decide form and saved record view |
| US-8: Reopen a decision | Reopen rule, blocked for Reviewed decisions | Reopen action, shown only when allowed |
| US-9: Notice reviews that are due | Due today and overdue status | Highlighting that distinguishes the two |
| US-10: Record the outcome | Outcome validation and storage, status change to Reviewed | Outcome form and view of choice and outcome |

## Coverage

All 10 stories are assigned to both units. No story is unassigned.
