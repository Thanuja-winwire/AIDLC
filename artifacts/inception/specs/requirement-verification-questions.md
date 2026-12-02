# Requirements Clarification Questions

Please answer the following questions by filling in the letter after each [Answer]: tag.

## Question 1
What technology stack should the system use?

A) Python (FastAPI) backend + React web frontend, SQLite/PostgreSQL database

B) Node.js (Express) backend + React web frontend, SQLite/PostgreSQL database

C) Java (Spring Boot) backend + web frontend, PostgreSQL database

D) Python-only app with Streamlit UI and SQLite

E) Other (please describe after [Answer]: tag below)

[Answer]: A) Python (FastAPI) backend + React web frontend, SQLite/PostgreSQL database

## Question 2
How should parking fees be calculated?

A) Flat hourly rate per vehicle type (rounded up to the next hour)

B) Hourly rate per vehicle type with a daily maximum cap

C) Rate configured per parking area and vehicle type, with a daily cap

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Flat hourly rate per vehicle type (rounded up to the next hour)

## Question 3
How should payments and customer login be handled?

A) Record payments manually (cash/card marked as paid by the attendant); username and password login with role-based access

B) Simulated online payment for customers; username and password login with role-based access

C) Real payment gateway integration; username and password login with role-based access

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Record payments manually (cash/card marked as paid by the attendant); username and password login with role-based access

## Question 4
What scope should reservations and violations have?

A) Reservations for a specific slot and time window (with conflict checks); violations logged by attendants with a fine amount

B) Reservations for an area (any free slot) and time window; violations logged by attendants with a fine amount

C) Basic reservations only, and violations as simple notes without fines

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Reservations for a specific slot and time window (with conflict checks); violations logged by attendants with a fine amount
