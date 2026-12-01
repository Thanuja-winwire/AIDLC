# Units of Work

## Unit 1: food-rescue-platform (single unit, modular monolith)

**Purpose**: connect Donors (restaurants, grocery stores), NGOs and Volunteers to manage surplus food listings, requests, pickups, deliveries, expiry tracking and history, with Admin oversight.

### Logical Modules
| Module | Responsibility |
|---|---|
| auth-users | Registration, login, roles (Donor, NGO, Volunteer, Admin), admin approval and deactivation |
| listings | Surplus listings, availability, quantity tracking, expiry flags |
| requests | NGO requests, donor approve/decline, reserved quantity, pickup scheduling |
| deliveries | Delivery tasks, volunteer claim, status updates (Picked Up, Delivered), receipt confirmation |
| expiry-job | Scheduled job that expires listings and closes pending requests |
| history-notifications | Role-scoped donation and delivery history, in-app notifications |
| admin | Dashboard totals, user management, platform-wide history |

### Code Organization (greenfield)
```
code/
  backend/   FastAPI app, one package per module above, tests
  frontend/  React web app, pages per role, shared UI components
```

### Technology (from approved specs)
React frontend, FastAPI backend, PostgreSQL database.
