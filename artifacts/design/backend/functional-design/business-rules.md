# Business Rules - Backend

## Auth and users
- BR-A1: Self-registration always creates role customer plus a linked Customer profile. Role cannot be chosen by the registrant.
- BR-A2: Email is unique (case-insensitive). Duplicate gives 409.
- BR-A3: Password minimum 8 characters, stored hashed. Inactive users get 403 on login.
- BR-A4: Only Admin creates staff, delivery_partner and admin users and deactivates users.
- BR-A5: Every route enforces role server-side; unauthenticated gives 401, wrong role 403.

## Catalog and slots
- BR-C1: Price must be > 0; unit must be kg or item. Price changes affect only future orders.
- BR-C2: Services and slots are deactivated, never deleted. Only active ones can be used on new orders or schedules.
- BR-C3: Slot end_time must be after start_time.

## Orders
- BR-O1: At least one item; quantity > 0; every service must be active.
- BR-O2: Customer role creates orders only for own profile (customer_id ignored). Staff/Admin must supply customer_id.
- BR-O3: Prices are snapshotted into order items at creation.
- BR-O4: Creation sets status placed, writes the first history row, and creates a pickup and a delivery task (pending).
- BR-O5 (scheduling): pickup_date >= today; delivery_date >= pickup_date; both slots must exist and be active. Violation gives 422.
- BR-O6: Rescheduling (Staff/Admin) applies the same rules and is allowed only while status is placed or picked_up for the delivery fields, and only placed for the pickup fields.
- BR-O7: Customers see only own orders; Delivery Partners cannot list orders.

## Status transitions
- BR-S1: Strictly forward order: placed -> picked_up -> processing -> ready -> out_for_delivery -> delivered. No skipping, no going back.
- BR-S2: cancelled is allowed only from placed or picked_up (before processing). Customer may cancel only own order in placed.
- BR-S3: delivered and cancelled are terminal.
- BR-S4: Staff and Admin make manual changes. Admin has no extra transition freedom.
- BR-S5: Each change appends a history row with actor and optional note.
- BR-S6: Completing the pickup task sets the order to picked_up (when placed); completing the delivery task sets delivered (when out_for_delivery). Otherwise 409.
- BR-S7: Invalid transition gives 409 with a message naming current and requested status.

## Assignment
- BR-D1: Only Staff/Admin assign, and only to active users with role delivery_partner.
- BR-D2: Assignment sets task status assigned; reassigning is allowed while the task is not done.
- BR-D3: A partner sees only own tasks, and may mark only own assigned task as done.
- BR-D4: A cancelled order's tasks cannot be assigned or completed.
- BR-D5: The delivery task can be completed only when the order is out_for_delivery; the pickup task only when the order is placed.

## Payments
- BR-P1: Amount > 0, method in cash | card | upi. Recorded by Staff/Admin only.
- BR-P2: Rejected (409) if paid so far + amount > total. No refunds, no edits, no negatives.
- BR-P3: payment_state recomputed after every payment.
- BR-P4: Payments cannot be recorded on cancelled orders.

## Feedback
- BR-F1: Only the Customer who owns the order, only when status is delivered.
- BR-F2: One feedback per order (409 on repeat); no edits.
- BR-F3: Rating integer 1-5; comment up to 500 characters.
- BR-F4: Staff/Admin can list all feedback.

## Reports
- BR-R1: Admin overview = order counts by status, total revenue (sum of payments), count of orders not fully paid (excluding cancelled), average rating (null when none).
