# Component Methods (signatures; detailed rules in Functional Design)

## AuthComponent
- `login(username, password) -> TokenResponse`
- `get_current_user(token) -> User`
- `require_roles(*roles) -> Dependency`

## UserComponent
- `register_customer(data) -> User`
- `create_staff(data, admin) -> User`
- `list_users(filters) -> list[User]`; `set_active(user_id, active) -> User`

## AreaSlotComponent
- `create_area / update_area / delete_area / list_areas`
- `create_slot(area_id, data) -> Slot`; `update_slot(slot_id, data)`; `set_slot_status(slot_id, status)`
- `list_slots(area_id, status, vehicle_type) -> list[Slot]`

## VehicleComponent
- `register_vehicle(data, actor) -> Vehicle`
- `list_vehicles(actor) -> list[Vehicle]`; `update_vehicle / delete_vehicle`

## ReservationComponent
- `create_reservation(vehicle_id, slot_id, start, end, actor) -> Reservation`
- `cancel_reservation(id, actor) -> Reservation`
- `list_reservations(actor, filters)`; `expire_stale() -> int`

## ParkingSessionComponent
- `record_entry(vehicle_id, slot_id, attendant) -> Session`
- `record_exit(session_id, attendant) -> SessionWithFee`
- `list_sessions(actor, filters)`

## FeeComponent
- `set_rate(vehicle_type, hourly_rate)`; `list_rates()`
- `calculate_fee(entry_time, exit_time, vehicle_type) -> Decimal`
- `record_payment(session_id, method, amount, attendant) -> Payment`

## ViolationComponent
- `log_violation(vehicle_id, type, notes, fine, attendant) -> Violation`
- `pay_violation(id, method, attendant)`; `waive_violation(id, admin)`
- `list_violations(actor, filters)`

## ReportComponent
- `current_occupancy() -> list[AreaOccupancy]`
- `range_report(start, end, area_id?) -> RangeReport`
- `export_csv(report) -> str`

## Frontend ApiClient
- `request(method, path, body?) -> Promise<T>`; typed wrappers per resource.
