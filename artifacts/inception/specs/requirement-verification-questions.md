# Requirements Clarification Questions

Please answer the following questions to help clarify the requirements.

## Question 1
What technology stack should the application use?

A) Python (FastAPI) backend + React frontend + SQLite/PostgreSQL

B) Node.js (Express) backend + React frontend + PostgreSQL

C) Java (Spring Boot) backend + React frontend + PostgreSQL

D) Python (Django) full-stack with server-rendered templates

E) Other (please describe after [Answer]: tag below)

[Answer]: A) Python (FastAPI) backend + React frontend + SQLite/PostgreSQL

## Question 2
How should payments be handled?

A) Record payments manually (cash/card/UPI marked as paid by staff), no online gateway

B) Integrate an online payment gateway (e.g., Stripe) for customers to pay in-app

C) Both manual recording and online gateway

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Record payments manually (cash/card/UPI marked as paid by staff), no online gateway

## Question 3
How should delivery assignment and pickup/delivery scheduling work?

A) Admin/Staff manually assign a delivery partner and customers choose a time slot

B) Auto-assign to an available delivery partner, customers choose a time slot

C) Delivery partners can view and accept open jobs themselves

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Admin/Staff manually assign a delivery partner and customers choose a time slot

## Question 4
Which notification and authentication approach is needed?

A) Email/password login with role-based access; no notifications (status visible in app only)

B) Email/password login with role-based access plus email notifications on status changes

C) Email/password login with role-based access plus SMS/email notifications

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Email/password login with role-based access; no notifications (status visible in app only)
