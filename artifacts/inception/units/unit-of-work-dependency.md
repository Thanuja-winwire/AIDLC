# Unit Dependencies

Only one unit exists, so there are no inter-unit dependencies.

| Unit | Depends on | Depended on by |
|---|---|---|
| crm-app | None (external: database only) | None |

## Internal module dependencies (backend)
| Module | Uses |
|---|---|
| customers | auth/users |
| leads | auth/users, customers, pipeline |
| pipeline | auth/users, leads |
| reminders | auth/users, customers, leads |
| interactions | auth/users, customers, leads |
| reports | all of the above (read-only) |

The frontend depends on the backend REST API only.
