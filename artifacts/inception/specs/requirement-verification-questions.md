# Requirements Clarification Questions

Please answer the following questions.

## Question 1
What type of application and technology stack should be used?

A) Web application: React frontend + Python (FastAPI) backend + SQLite/PostgreSQL

B) Web application: React frontend + Node.js (Express) backend + PostgreSQL

C) Server-rendered web app (e.g., Django) with a single codebase

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Web application: React frontend + Python (FastAPI) backend + SQLite/PostgreSQL

## Question 2
How should parking fees be calculated?

A) Flat hourly rate per area/vehicle type, rounded up to the next hour

B) Tiered rates (first hour, additional hours, daily maximum) per vehicle type

C) Flat fee per entry regardless of duration

D) Other (please describe after [Answer]: tag below)

[Answer]: B) Tiered rates (first hour, additional hours, daily maximum) per vehicle type

## Question 3
How should payments and authentication be handled?

A) Simple email/password login with role-based access; payments recorded manually by attendants (no payment gateway)

B) Email/password login with role-based access plus simulated online payment for customers

C) Integration with a real payment gateway (e.g., Stripe)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Simple email/password login with role-based access; payments recorded manually by attendants (no payment gateway)

## Question 4
Do you want any extension rule sets (e.g., security baseline) enforced? 

A) No, skip extensions

B) Yes, enforce security baseline rules

C) Other (please describe after [Answer]: tag below)

[Answer]: B) Yes, enforce security baseline rules
