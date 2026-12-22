# ADR-001: Adopt Hexagonal Architecture

## Status

Accepted for the initial Kuya Bahay implementation.

## Context

Kuya Bahay needs a property-listing website with public browsing, direct contact, newsletter subscription, and a client-managed admin workflow. The project may be handed over to another developer, team, framework, database, or service provider later.

If business rules are placed inside UI components, API handlers, ORM models, or provider SDK calls, a handoff or technology change will require risky rewrites.

## Decision

Use hexagonal architecture with:

- A framework-independent domain core
- Application use cases that depend on ports
- Inbound adapters for web, HTTP, admin, and jobs
- Outbound adapters for persistence, media, contact delivery, authentication, maps, and analytics
- A composition root that wires concrete implementations

## Consequences

### Benefits

- Business logic is portable and independently testable.
- A future developer can replace infrastructure at the edge.
- The public UI and admin UI can evolve independently of the core.
- The system can start with a simple database or CMS and migrate later.
- External contact providers can change without changing inquiry rules.

### Costs

- More interfaces and mapping code than a direct CRUD implementation.
- Developers must preserve boundaries and resist shortcuts.
- Small features may require changes across domain, application, and adapter layers.

These costs are accepted because this project explicitly values turnover, maintainability, and replaceable infrastructure.

## Alternatives considered

### Framework-first CRUD

Rejected as the primary architecture because business rules tend to become coupled to controllers, ORM entities, and framework lifecycle hooks.

### Microservices

Rejected for the first release because the product does not require independent deployments or distributed ownership. The bounded contexts can remain modular inside one deployable system.

### Clean architecture without explicit ports

Rejected because the handoff requirement benefits from naming and documenting the replaceable boundaries directly.

## Review trigger

Revisit this decision if the team introduces multiple independently deployed products, separate domain ownership, or external listing feeds with materially different business rules.
