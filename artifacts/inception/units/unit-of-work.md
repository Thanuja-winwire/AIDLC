# Units of Work: Meridian Learning Portal

The portal is split by application layer into two units, built in order: Portal API, then Portal Web.

## Unit 1: portal-api (Portal API)
- **Type**: Independently run service
- **Technology**: Node.js, Express, TypeScript, PostgreSQL
- **Purpose**: Holds the data and enforces every business rule

**Responsibilities**
- Registration, sign-in, sign-out, sessions and password hashing
- Role and ownership checks on every request
- User management and first administrator setup script
- Courses, lessons, quizzes, publishing and removal
- Catalog, enrollment and lesson progress
- Quiz grading, without exposing answer keys
- Certificate eligibility, issuing and PDF download
- Instructor progress reporting
- Database schema and setup
- Automated tests for access control, grading, progress and certificate eligibility

## Unit 2: portal-web (Portal Web)
- **Type**: Independently run web application
- **Technology**: React, TypeScript
- **Purpose**: Screens for all three roles, using the Portal API

**Responsibilities**
- Registration, sign-in, sign-out and role-based home pages and navigation
- Learner screens: catalog, course details, My courses, lessons, quizzes, certificates
- Instructor screens: course, lesson and quiz authoring, publishing, learner progress
- Administrator screens: users and courses
- Input feedback and clear loading, empty and error states, on a responsive layout

The web app may hide actions a role cannot use, but the API is what enforces access.

## Code Organisation
One repository with two folders that are installed and run independently. No shared package or workspaces.

```text
code/
  api/        # Portal API: own package manifest, source, tests, database scripts
  web/        # Portal Web: own package manifest, source, tests
  README.md   # How to set up and run both
```

Each unit defines its own types. The web app's request and response types must match the API's actual contract.

## Boundaries
- Only portal-api accesses the database.
- portal-web communicates with portal-api over HTTP only; neither imports code from the other.
- Hosting is decided in the Release phase.
