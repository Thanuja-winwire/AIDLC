# Business Rules - Frontend

Server rules are authoritative; the UI mirrors them for usability only.

- FR-U1: Routes are guarded by role; wrong role redirects to the role home. Unauthenticated users go to Login. Any 401 response clears the session and redirects to Login.
- FR-U2: Role homes: admin -> Overview, staff -> Orders, delivery_partner -> Tasks, customer -> My Orders.
- FR-U3: Registration: name, valid email, phone, address required; password at least 8 characters.
- FR-U4: New order: at least one item row, quantity > 0, only active services and slots offered, pickup date not before today, delivery date not before pickup date. Show live total from catalog prices.
- FR-U5: Status control shows only the next valid status (plus Cancel while placed or picked_up) to Staff/Admin.
- FR-U6: Payment form: amount > 0 and not above the balance due; the balance is displayed.
- FR-U7: Feedback form appears only for delivered orders without feedback; rating 1-5 required, comment up to 500 characters.
- FR-U8: Partner Tasks show a Mark done button only on assigned tasks whose order stage allows it.
- FR-U9: Every list has loading, empty and error states. Backend `detail` messages are shown in an error banner.
- FR-U10: Destructive actions (cancel order, deactivate user) ask for confirmation.
