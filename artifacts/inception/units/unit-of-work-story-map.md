# Story to Unit Map

All stories are assigned to **food-rescue-platform**.

| Story | Title | Primary modules |
|---|---|---|
| US-1 | Register and Manage Account | auth-users |
| US-2 | Create and Manage Surplus Listings | listings |
| US-3 | Review Requests and Schedule Pickup | requests |
| US-4 | Register and Browse Available Food | auth-users, listings |
| US-5 | Request a Donation and Choose Fulfilment | requests, deliveries |
| US-6 | Confirm Receipt | deliveries, history-notifications |
| US-7 | Register and Claim Delivery Tasks | deliveries |
| US-8 | Update Delivery Status | deliveries, history-notifications |
| US-9 | Approve and Manage Users | admin, auth-users |
| US-10 | Platform Overview and Reports | admin |
| US-11 | Donation History and Notifications | history-notifications |
| US-12 | Volunteer and Role-Based History | history-notifications |
| US-13 | Concurrency and Expiry Safeguards | listings, requests, deliveries, expiry-job |

Coverage: 13 of 13 stories assigned.
