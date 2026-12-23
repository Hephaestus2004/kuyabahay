# Delivery Plan and Handoff Checklist

For the current client-preview scope and deferred launch work, see [TODO.md](../TODO.md).

## Suggested implementation order

1. Define domain types, value objects, invariants, and application errors.
2. Implement in-memory adapters and test the use cases.
3. Implement listing persistence and media storage adapters.
4. Add public listing routes and UI.
5. Add inquiry and direct-contact adapters.
6. Add newsletter subscription and unsubscribe flows.
7. Add admin authentication and listing management.
8. Add observability, analytics, accessibility, and performance checks.
9. Add optional calculator, map view, blog, or external feed adapters only after the core flow is stable.

## Test layers

### Domain tests

Fast unit tests for listing status, publication rules, price validation, and consent rules.

### Application tests

Use fake repositories and fake providers to verify complete use cases without infrastructure.

### Adapter tests

Verify mapping, SQL/query behavior, provider requests, and error translation.

### Contract tests

Verify that HTTP/API adapters produce the expected public contract and do not leak persistence details.

### Browser tests

Verify the critical visitor paths:

- Search and filter listings
- Open a listing detail page
- Start phone/Messenger/WhatsApp contact
- Submit an inquiry
- Subscribe to the newsletter
- Admin publishes a listing and it becomes publicly visible

## Handoff checklist

- [ ] `domain/` has no framework or infrastructure imports.
- [ ] Each external system has an outbound port and adapter.
- [ ] Composition/wiring is centralized.
- [ ] The database can be replaced without editing domain rules.
- [ ] The frontend can be replaced without editing use cases.
- [ ] Visitor login is not required for browsing or contacting Kuya Bahay.
- [ ] No chatbot or AI-like support element is present.
- [ ] Direct contact actions preserve listing context.
- [ ] Newsletter consent and unsubscribe are implemented.
- [ ] Admin authorization is enforced server-side.
- [ ] Images are optimized and lazy-loaded.
- [ ] Anime.js is isolated to presentation code and respects reduced motion.
- [ ] Empty, loading, error, sold, reserved, and archived states are designed.
