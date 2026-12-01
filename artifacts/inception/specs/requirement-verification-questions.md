# Requirements Clarification Questions

Please answer the following questions to help clarify the requirements.

## Question 1
What type of application and technology stack should be built?

A) Web app: React frontend + Python (FastAPI) backend + SQLite/PostgreSQL

B) Web app: React frontend + Node.js (Express) backend + PostgreSQL

C) Server-rendered web app (e.g. Django) with a single codebase

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Web app: React frontend + Python (FastAPI) backend + SQLite/PostgreSQL

## Question 2
How should "record payments" work?

A) Record-only: users/admin log payments manually (amount, date, milestone, status); no real payment gateway

B) Integrate a real payment gateway (e.g. Stripe) with escrow-style flow

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Record-only: users/admin log payments manually (amount, date, milestone, status); no real payment gateway

## Question 3
How should messaging and file deliverables work?

A) Simple per-contract text message threads; deliverables are links/notes with status (submitted, accepted, rejected)

B) Real-time chat (websockets) plus file uploads for deliverables

C) Text messages per contract plus file uploads for deliverables (no real-time)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Simple per-contract text message threads; deliverables are links/notes with status (submitted, accepted, rejected)

## Question 4
How should users sign up and what can Admin do?

A) Self-signup as Freelancer or Client with email/password; Admin can manage users, view all projects/contracts/payments, and suspend accounts

B) Admin-created accounts only; Admin has full oversight

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Self-signup as Freelancer or Client with email/password; Admin can manage users, view all projects/contracts/payments, and suspend accounts

## Question 5
Should the key requirements below be applied as stated?

A) Yes: authentication via JWT, role-based access control, single currency (USD), no email notifications

B) Same as A but with email notifications for key events

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes: authentication via JWT, role-based access control, single currency (USD), no email notifications
