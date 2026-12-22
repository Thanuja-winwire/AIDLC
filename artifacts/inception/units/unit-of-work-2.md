# Units of Work: Meridian Learning Portal (Version 2)

The portal is split by application layer into two units, built in order: Portal API, then Portal Web. Version 2 adds public certificate verification to both units.

## Unit 1: portal-api (Portal API)
- **Type**: Independently run service
- **Technology**: Node.js, Express, TypeScript, PostgreSQL
- **Purpose**: Holds the data and enforces every business rule

**Responsibilities**
- Registration, sign-in, sign-out, sessions and password hashing
- Role and ownership checks on every protected request
- User management and first administrator setup script
- Courses, lessons, quizzes, publishing and removal
- Catalog, enrollment and lesson progress
- Quiz grading, without exposing answer keys
- Certificate eligibility, issuing and PDF download
- Instructor progress reporting
- Database schema and setup
- **New:** public certificate lookup by exact ID, returning only learner name, course title, completion date and certificate ID
- **New:** limit on repeated lookups per visitor
- **New:** verification page address on every new PDF download, taken from configuration
- Automated tests for access control, grading, progress, certificate eligibility, verification lookup and the lookup limit

## Unit 2: portal-web (Portal Web)
- **Type**: Independently run web application
- **Technology**: React, TypeScript
- **Purpose**: Screens for all three roles and for visitors, using the Portal API

**Responsibilities**
- Registration, sign-in, sign-out and role-based home pages and navigation
- Learner screens: catalog, course details, My courses, lessons, quizzes, certificates
- Instructor screens: course, lesson and quiz authoring, publishing, learner progress
- Administrator screens: users and courses
- **New:** public verification page, opened without signing in, by typed ID or direct link
- **New:** "Verify a certificate" link on the sign-in page
- Input feedback and clear loading, empty and error states, on a responsive layout

The web app may hide actions a role cannot use, but the API is what enforces access.

## Code Organisation
One repository with two folders that are installed and run independently. No shared package or workspaces.

Version 1 code stays as it is in `code/`. Version 2 is built in `code/v2/`, starting from a copy of version 1.

```text
code/v2/
  api/        # Portal API: own package manifest, source, tests, database scripts
  web/        # Portal Web: own package manifest, source, tests
  README.md   # How to set up and run both
```

Each unit defines its own types. The web app's request and response types must match the API's actual contract.

## Boundaries
- Only portal-api accesses the database.
- portal-web communicates with portal-api over HTTP only; neither imports code from the other.
- The certificate lookup is the only addition that returns learner information without sign-in.
- Hosting is decided in the Release phase.
