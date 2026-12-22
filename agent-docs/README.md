# Kuya Bahay Agent Documentation

This folder is the architecture and delivery handoff for the Kuya Bahay property website.

## Documents

1. [Architecture](./architecture.md) — the hexagonal architecture and dependency rules.
2. [Domain model](./domain-model.md) — business concepts, invariants, and use cases.
3. [Ports and adapters](./ports-and-adapters.md) — replaceable interfaces and infrastructure implementations.
4. [Application boundaries](./application-boundaries.md) — recommended project structure and module ownership.
5. [API contracts](./api-contracts.md) — transport-facing contracts without coupling the core to HTTP.
6. [Data model](./data-model.md) — persistence-neutral records and mapping guidance.
7. [Delivery plan](./delivery-plan.md) — implementation order, testing strategy, and handoff checklist.
8. [ADR-001](./adr-001-hexagonal-architecture.md) — the architecture decision record.

## Working rule

Business logic belongs in the domain and application core. Frameworks, databases, UI libraries, authentication providers, messaging providers, and third-party APIs are replaceable adapters at the edge.

If changing a technology requires editing domain rules, the dependency direction has been violated.
