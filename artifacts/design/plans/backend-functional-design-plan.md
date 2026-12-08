# Functional Design Plan: backend

## Scope
Detailed business logic, domain entities and business rules for the Backend API unit (stories US-01 to US-10). Technology-agnostic. Follows the approved app architecture.

## Steps
- [x] Analyse unit context and stories
- [x] Answer clarifying questions below
- [x] Generate `backend/functional-design/domain-entities.md`
- [x] Generate `backend/functional-design/business-rules.md`
- [x] Generate `backend/functional-design/business-logic-model.md`

## Questions (answered)
1. Status transitions: A) strict forward-only, plus Cancelled from any open status.
2. Time slots: A) fixed Morning, Afternoon and Evening windows, no past dates.
3. Payments: A) overpayment allowed, rejected on Cancelled orders.
4. Task completion: A) moves the order forward only if in the expected state, otherwise 409.
5. Deactivation and seed: A) soft-deactivate only, seed admin from config, no self-deactivation.
