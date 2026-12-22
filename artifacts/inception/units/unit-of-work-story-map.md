# Story to Unit Map

Every story needs both units: portal-api enforces the rules and portal-web provides the screens.

| Story | Title | portal-api | portal-web |
|---|---|---|---|
| US-01 | Register as a learner | Validation, hashing, Learner-only account | Registration form |
| US-02 | Sign in and out securely | Sessions, role checks | Sign-in, sign-out, role home pages, protected routes |
| US-03 | Browse the catalog and enroll | Published catalog, enrollment rules | Catalog, course details, enroll action |
| US-04 | Study lessons and track progress | Enrolled-only content, progress | My courses, lesson view |
| US-05 | Take a quiz and retake it | Grading, attempts, pass status | Quiz and result screens |
| US-06 | Earn and download a certificate | Eligibility, issuing, PDF | Certificate view and download |
| US-07 | Create and edit a course with lessons | Course and lesson management, ownership | Course and lesson editor |
| US-08 | Build course quizzes | Quiz validation and management | Quiz editor |
| US-09 | Publish and unpublish a course | Publishing rules | Publish controls |
| US-10 | View learner progress | Owner-only reporting | Learner progress view |
| US-11 | Create staff accounts | Administrator-only creation, setup script | Staff account form |
| US-12 | Manage and deactivate users | User management, session cut-off | User list and edit screens |
| US-13 | Oversee and remove courses | Edit, unpublish, soft removal | Course administration, removal confirmation |

## Coverage
- All 13 stories (US-01 to US-13) are assigned.
- US-11's setup script is delivered by portal-api only.
