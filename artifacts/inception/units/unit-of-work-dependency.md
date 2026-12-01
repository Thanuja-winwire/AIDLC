# Unit Dependency Matrix

| Unit | Depends on | Depended on by |
|---|---|---|
| food-rescue-platform | PostgreSQL (external) | none |

There are no inter-unit dependencies. Internal module dependencies:

| Module | Depends on |
|---|---|
| auth-users | none |
| listings | auth-users |
| requests | listings, auth-users, history-notifications |
| deliveries | requests, auth-users, history-notifications |
| expiry-job | listings, requests, history-notifications |
| history-notifications | auth-users |
| admin | all modules (read and manage) |
