# Kuya Bahay Architecture

## Decision

Use **hexagonal architecture** (ports and adapters) for the website and its management capabilities.

The core owns property-business rules and application workflows. The outside world connects through explicit ports.

```text
                    Inbound adapters
        Web UI / HTTP API / Admin UI / Webhooks
                              |
                              v
                    Inbound application ports
                              |
        +---------------------------------------------+
        |              Application core               |
        |  Use cases + domain model + business rules  |
        +---------------------------------------------+
                              |
                              v
                    Outbound application ports
                              |
        Database / image storage / email / CRM / maps
                    Outbound adapters
```

## Dependency rule

Dependencies point inward:

```text
Adapters -> Application ports/use cases -> Domain
```

The domain must not import:

- React, Vue, Angular, Next.js, Express, NestJS, or another framework
- ORM models or database clients
- HTTP request/response objects
- browser APIs
- Anime.js or presentation animation code
- email, SMS, Messenger, WhatsApp, CRM, or analytics SDKs
- authentication-provider SDKs

## Core responsibilities

### Domain

Owns concepts and rules such as:

- A listing has a valid status, price, location, and property type.
- A listing cannot be publicly shown when it is archived, sold, or missing required publication data.
- A contact inquiry must identify the visitor's contact method and the requested property when submitted from a listing.
- A newsletter subscription requires a valid email and explicit consent.

### Application

Orchestrates use cases and ports. It decides what must happen, but not how a database, browser, or provider performs it.

### Adapters

Translate external details into port contracts and translate core results back to external formats.

Examples:

- REST or server actions translate HTTP input into `SearchListings`.
- A PostgreSQL repository maps rows to domain objects.
- A WhatsApp adapter turns a contact intent into a provider-specific deep link.
- A React adapter renders view models and triggers inbound ports.

## Architectural goals

1. Replace the database without changing business rules.
2. Replace the frontend framework without changing use cases.
3. Replace email, Messenger, WhatsApp, CRM, or analytics providers independently.
4. Test business logic without a browser, network, database, or real provider.
5. Let a future developer understand the system from the domain outward.

## Explicit non-goals

- Building a generic marketplace platform before Kuya Bahay needs one.
- Adding visitor login or saved accounts in the first release.
- Adding chatbot or AI-like support features.
- Hiding business rules inside controllers, React components, ORM hooks, or database triggers.
