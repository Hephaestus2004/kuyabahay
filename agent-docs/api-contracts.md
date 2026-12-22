# API and Transport Contracts

These contracts describe intent. The implementation may expose REST, server actions, GraphQL, or another transport without changing the core use cases.

## Public routes

### `GET /api/listings`

Query parameters:

- `q`
- `location`
- `transactionType`
- `propertyType`
- `minPrice`
- `maxPrice`
- `bedrooms`
- `sort`
- `page`
- `pageSize`

Returns only published listings and a pagination object.

### `GET /api/listings/:slug`

Returns public listing details. Sold, reserved, or archived records may return a limited status page rather than private details.

### `POST /api/inquiries`

Input:

```json
{
  "listingId": "optional-id",
  "name": "Visitor name",
  "email": "visitor@example.com",
  "phone": "+63...",
  "preferredChannel": "whatsapp",
  "message": "I would like to schedule a viewing.",
  "consentToContact": true
}
```

The response returns a safe receipt/reference. It must not expose internal provider or database details.

### `POST /api/newsletter-subscriptions`

Input:

```json
{
  "email": "visitor@example.com",
  "source": "homepage"
}
```

The endpoint must be idempotent and must support a clear unsubscribe path.

## Admin routes

Admin routes should call the same application use cases as any other inbound adapter:

- `POST /admin/listings`
- `PATCH /admin/listings/:id`
- `POST /admin/listings/:id/publish`
- `POST /admin/listings/:id/status`
- `POST /admin/listings/:id/media`
- `GET /admin/inquiries`
- `PATCH /admin/contact-profile`

Authentication and authorization must run before invoking the use case. The use case still receives actor context and must enforce sensitive policies.

## Error contract

Transport adapters should map application errors into stable categories:

- `VALIDATION_ERROR`
- `NOT_FOUND`
- `CONFLICT`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `DEPENDENCY_UNAVAILABLE`
- `UNEXPECTED_ERROR`

Do not return stack traces, SQL errors, provider tokens, or internal implementation details.
