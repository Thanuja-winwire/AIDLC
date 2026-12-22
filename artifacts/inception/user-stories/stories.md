# User Stories: Meridian Learning Portal

Stories are organised by role and journey.

## Shared: Accounts and Access

### US-01: Register as a learner (FR-02)
**Persona**: Learner

As a learner, I want to register myself, so that I can start taking courses.

**Acceptance criteria**
- Registering with a name, unused email and valid password (at least 8 characters) creates a Learner account.
- A duplicate email (ignoring letter case) or an invalid field is rejected with a clear message.
- Any role supplied in the registration request is ignored; the account is always a Learner.
- Passwords are stored only as salted hashes.

### US-02: Sign in and out securely (FR-01, FR-05)
**Persona**: Learner, Instructor, Administrator

As a portal user, I want to sign in and out, so that only I can use my account.

**Acceptance criteria**
- Valid credentials sign the user in and open the home page for their role.
- A wrong email, wrong password or deactivated account is refused with the same generic message.
- Signing out ends the session, and expired sessions require signing in again.
- Signed-out requests to protected pages or actions are rejected.
- The API refuses any action outside the user's role, even if called directly.

## Learner Journey

### US-03: Browse the catalog and enroll (FR-09)
**Persona**: Learner

As a learner, I want to browse courses and enroll, so that I can study what is relevant to me.

**Acceptance criteria**
- The catalog lists only published courses, with an empty state when there are none.
- Course details show the title, description, instructor and lesson and quiz outline.
- Enrolling adds the course to "My courses"; enrolling twice does not create a second enrollment.
- Unpublished and removed courses cannot be enrolled in, including by direct request.

### US-04: Study lessons and track progress (FR-10)
**Persona**: Learner

As a learner, I want to read lessons and mark them complete, so that I can see how far I have got.

**Acceptance criteria**
- Lessons appear in the instructor's order, with their text and video links.
- Marking a lesson complete is saved and updates the course progress; repeating it changes nothing.
- "My courses" shows progress for each enrolled course.
- Lesson content is available only to learners enrolled in that course.
- If a course is unpublished, learners already enrolled can still continue it.

### US-05: Take a quiz and retake it (FR-11)
**Persona**: Learner

As a learner, I want to take a quiz and see my result, so that I know whether I passed.

**Acceptance criteria**
- Only enrolled learners can take the quiz.
- All questions must be answered before submitting.
- The quiz is graded automatically and shows only the score and pass or fail.
- Neither the quiz nor the result reveals correct answers or which questions were wrong.
- Retakes are unlimited, and once a quiz is passed a later lower score does not remove the pass.

### US-06: Earn and download a certificate (FR-12)
**Persona**: Learner

As a learner, I want a certificate when I finish a course, so that I can prove I completed it.

**Acceptance criteria**
- A certificate is issued once all lessons are complete and every quiz is passed, and only once per course.
- It shows the learner name, course title, completion date and a unique certificate number.
- The learner can download it as a PDF; other learners cannot.
- No certificate is issued while any lesson is incomplete or any quiz is not passed.
- Content added after the certificate is earned is optional: the course stays completed and the certificate stays valid.
- The certificate remains downloadable if the course is later unpublished or removed.

## Instructor Journey

### US-07: Create and edit a course with lessons (FR-06)
**Persona**: Instructor

As an instructor, I want to create courses with ordered lessons, so that learners can follow my material.

**Acceptance criteria**
- The instructor can create a course with a title and description, and it starts unpublished.
- Lessons with text and video links can be added, edited, reordered and removed.
- Missing required fields and invalid links are rejected with a clear message.
- An instructor cannot view or edit another instructor's course in the authoring area.

### US-08: Build course quizzes (FR-06)
**Persona**: Instructor

As an instructor, I want to add multiple-choice quizzes, so that I can check understanding.

**Acceptance criteria**
- Each question has at least two options and exactly one correct answer.
- A quiz needs at least one question, and has a pass mark from 1 to 100% (default 70%).
- The instructor can edit and remove quizzes and questions on their own courses.
- Editing a quiz does not withdraw certificates already earned.

### US-09: Publish and unpublish a course (FR-07)
**Persona**: Instructor

As an instructor, I want to control when my course is visible, so that learners only see finished work.

**Acceptance criteria**
- A course needs at least one lesson before it can be published.
- Publishing adds it to the catalog; unpublishing removes it from the catalog and blocks new enrollments.
- Existing progress and certificates are unaffected by unpublishing.
- Only the owning instructor (or an administrator, to unpublish) can change this.

### US-10: View learner progress (FR-13)
**Persona**: Instructor

As an instructor, I want to see how enrolled learners are doing, so that I can spot who is struggling.

**Acceptance criteria**
- For each own course, the view lists enrolled learners with lesson progress, quiz results and completion status.
- Quiz results show each learner's best score and pass status.
- A course with no enrollments shows an empty state.
- Requests for another instructor's course data are refused.

## Administrator Journey

### US-11: Create staff accounts (FR-03)
**Persona**: Administrator

As an administrator, I want to create instructor and administrator accounts, so that staff get the right access.

**Acceptance criteria**
- The administrator enters a name, email, role and initial password.
- A duplicate email or invalid field is rejected.
- Only administrators can create these accounts.
- A setup script creates the first administrator, and running it again does not create a duplicate.

### US-12: Manage and deactivate users (FR-04)
**Persona**: Administrator

As an administrator, I want to view, edit and deactivate users, so that access stays correct.

**Acceptance criteria**
- The user list shows name, email, role and active status.
- The administrator can edit a user's name and email, subject to the same validation as creation.
- A deactivated user cannot sign in, and any open session stops working on its next request.
- Deactivation keeps the user's courses, progress and certificates.
- Administrators cannot deactivate their own account.

### US-13: Oversee and remove courses (FR-08)
**Persona**: Administrator

As an administrator, I want to edit, unpublish or remove any course, so that the catalog stays appropriate.

**Acceptance criteria**
- The administrator can view and edit every course that has not been removed, including unpublished ones.
- Removal asks for confirmation.
- A removed course is hidden from the catalog, course lists and course pages for every role.
- Progress records and earned certificates are kept.
- Non-administrators cannot remove courses.

## Persona Map

| Persona | Stories |
|---|---|
| Learner | US-01 to US-06 |
| Instructor | US-02, US-07 to US-10 |
| Administrator | US-02, US-11 to US-13 |
