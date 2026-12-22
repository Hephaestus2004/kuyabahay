# Persistence-Neutral Data Model

The database is an adapter. These records describe the information that must persist, not the tables or ORM syntax that will be used.

## Mapping principles

- Domain entities use meaningful types and invariants.
- Persistence records may use strings, nullable columns, join tables, and provider IDs.
- Mapping happens inside the persistence adapter.
- Never return persistence records directly from an API or UI adapter.
- Store monetary values as precise numeric values, with currency stored separately.
- Store image metadata separately from the binary media object.

## Suggested records

### `listings`

Identity, publication status, transaction type, property type, title, description, pricing, location fields, specifications, featured flag, and timestamps.

### `listing_media`

Listing ID, storage key, alt text, sort order, width, height, mime type, and publication state.

### `listing_features`

Listing ID, feature key, display label, and sort order.

### `inquiries`

Visitor details, listing reference, preferred channel, message, consent, source, delivery state, and timestamps.

### `newsletter_subscriptions`

Normalized email, consent timestamp, subscription status, source, unsubscribe token or provider reference, and timestamps.

### `admin_users` / external identity mapping

Keep this minimal when using a managed auth provider. Store only the application identity, role, status, and provider subject identifier required by the authorization adapter.

## Search and indexing

The persistence adapter should own indexes for:

- publication status
- transaction type and property type
- normalized location fields
- price
- published date
- featured flag
- slug uniqueness

Search relevance and database-specific full-text features should remain inside the repository adapter. The application port should express search intent, not SQL syntax.
