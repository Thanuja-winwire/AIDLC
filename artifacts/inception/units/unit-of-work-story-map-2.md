# Story to Unit Map (Version 2)

portal-api enforces the rules and portal-web provides the screens.

| Story | Title | portal-api | portal-web | Version 2 |
|---|---|---|---|---|
| US-01 | Register as a learner | Validation, hashing, Learner-only account | Registration form | Unchanged |
| US-02 | Sign in and out securely | Sessions, role checks, public lookup exception | Sign-in, sign-out, role home pages, protected routes, public verification route | Updated |
| US-03 | Browse the catalog and enroll | Published catalog, enrollment rules | Catalog, course details, enroll action | Unchanged |
| US-04 | Study lessons and track progress | Enrolled-only content, progress | My courses, lesson view | Unchanged |
| US-05 | Take a quiz and retake it | Grading, attempts, pass status | Quiz and result screens | Unchanged |
| US-06 | Earn and download a certificate | Eligibility, issuing, PDF with verification address | Certificate view and download | Updated (API) |
| US-07 | Create and edit a course with lessons | Course and lesson management, ownership | Course and lesson editor | Unchanged |
| US-08 | Build course quizzes | Quiz validation and management | Quiz editor | Unchanged |
| US-09 | Publish and unpublish a course | Publishing rules | Publish controls | Unchanged |
| US-10 | View learner progress | Owner-only reporting | Learner progress view | Unchanged |
| US-11 | Create staff accounts | Administrator-only creation, setup script | Staff account form | Unchanged |
| US-12 | Manage and deactivate users | User management, session cut-off | User list and edit screens | Unchanged |
| US-13 | Oversee and remove courses | Edit, unpublish, soft removal | Course administration, removal confirmation | Unchanged |
| US-14 | Verify a certificate by its ID | Public lookup with limited fields, validity rules | Verification page, sign-in page link, result and error states | New |
| US-15 | Open a certificate result from a direct link | Same public lookup | Direct link route, check another ID | New |
| US-16 | Limit repeated verification lookups | Lookup limit per visitor | "Try again later" message | New |

## Coverage
- All 16 stories (US-01 to US-16) are assigned.
- US-11's setup script is delivered by portal-api only.
- US-06's version 2 change (the printed address) is in portal-api only.
