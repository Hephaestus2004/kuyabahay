# Application Boundaries and Project Structure

The implementation may use any suitable framework, but its folders should communicate the dependency direction.

```text
src/
  domain/
    listings/
    inquiries/
    newsletter/
    shared/
  application/
    listings/
    inquiries/
    newsletter/
    contact-profile/
    administration/
  ports/
    inbound/
    outbound/
  adapters/
    inbound/
      web/
      http/
      admin/
    outbound/
      persistence/
      media/
      contact-delivery/
      auth/
      maps/
      analytics/
  composition/
    container.ts
    routes.ts
```

## Ownership rules

### `domain/`

Pure business objects, value objects, policies, validation, and domain errors. No I/O.

### `application/`

Use-case orchestration. It loads domain objects through ports, applies policies, persists changes, and returns application results.

### `ports/`

The stable contracts used by the core. Keep them narrow and capability-based.

### `adapters/inbound/`

Converts user or transport input into inbound-port calls. It owns route parsing, form validation for presentation concerns, status codes, and view-model formatting.

### `adapters/outbound/`

Implements repositories and external service ports. It owns SQL, SDKs, HTTP clients, retry policies, and provider-specific mapping.

### `composition/`

Wires concrete adapters to application use cases. This is the only place where the application chooses a database, provider, or framework implementation.

## Dependency checks

Automated checks should fail when:

- `domain/` imports from `application/` or `adapters/`
- `application/` imports from a concrete adapter
- UI components call repositories directly
- API handlers contain listing publication or inquiry policy
- ORM entities are returned directly to the browser

## Frontend guidance

UI components should receive view models and callbacks/use-case actions. They should not know whether listings came from PostgreSQL, a CMS, or an API.

Anime.js belongs in a presentation adapter or motion utility. It must not be imported by domain or application code.

## Administration guidance

Admin authentication is an inbound concern. The authenticated identity can be passed as actor context to an application use case, which evaluates authorization policies. Do not put authorization rules only in the UI.
