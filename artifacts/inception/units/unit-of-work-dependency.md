# Unit Dependencies

| Unit | Depends on | Notes |
|---|---|---|
| parking-management-app | None (external) | Single self-contained unit |

Internal dependencies: the React frontend calls the FastAPI backend over HTTP/JSON. Backend modules share one database; parking depends on tariffs, reservations, areas_slots and vehicles; payments and violations depend on parking and vehicles; reports and audit read from all.

No inter-unit dependencies exist.
