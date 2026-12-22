# Ports and Adapters

Ports are stable contracts owned by the application core. Adapters implement them.

## Inbound ports

Inbound ports are use-case interfaces called by web pages, API routes, admin screens, jobs, or tests.

```ts
interface SearchListings {
  execute(query: SearchListingsQuery): Promise<SearchListingsResult>;
}

interface GetListingDetails {
  execute(input: { slug: string }): Promise<ListingDetailsResult>;
}

interface SubmitInquiry {
  execute(input: SubmitInquiryCommand): Promise<InquiryReceipt>;
}

interface SubscribeToNewsletter {
  execute(input: { email: string; source: string }): Promise<SubscriptionReceipt>;
}
```

The exact language and framework may change. The boundary and input/output intent should not.

## Outbound ports

### Repositories

```ts
interface ListingRepository {
  findPublished(query: ListingSearch): Promise<Listing[]>;
  findPublishedBySlug(slug: string): Promise<Listing | null>;
  save(listing: Listing): Promise<void>;
  findById(id: ListingId): Promise<Listing | null>;
}

interface InquiryRepository {
  save(inquiry: Inquiry): Promise<void>;
  list(query: InquiryListQuery): Promise<Inquiry[]>;
}

interface NewsletterRepository {
  findByEmail(email: string): Promise<NewsletterSubscription | null>;
  save(subscription: NewsletterSubscription): Promise<void>;
}
```

### Providers

```ts
interface MediaStorage {
  store(file: UploadableMedia): Promise<StoredMedia>;
  remove(key: string): Promise<void>;
}

interface ContactDelivery {
  deliver(inquiry: Inquiry): Promise<DeliveryReceipt>;
}

interface Clock {
  now(): Date;
}
```

`ContactDelivery` may be implemented with email, CRM, Messenger, WhatsApp, or a simple notification queue. The core only knows that an inquiry was delivered or that delivery failed.

## Adapter map

| Concern | Initial adapter | Replaceable with |
|---|---|---|
| Visitor UI | React/Next.js or selected frontend | Another web framework or server-rendered UI |
| Admin UI | Protected web routes | Separate admin app |
| Persistence | Relational database repository | Document database, hosted CMS, external property feed |
| Media | Object storage adapter | CMS media library or another bucket provider |
| Contact | `mailto`, phone, Messenger/WhatsApp deep links, notification delivery | CRM, helpdesk, email service |
| Auth | Admin auth provider adapter | Custom auth, managed identity, or existing company SSO |
| Maps | Map adapter | Static map, different map provider, or no map |
| Analytics | Event adapter | Another analytics provider or no analytics |

## Rules for adapters

- Adapters translate; they do not redefine business policy.
- Provider errors become application-level errors at the boundary.
- External IDs must not leak into domain rules unless they are part of a deliberate port contract.
- API DTOs and persistence records must be mapped to domain types.
- A fake/in-memory adapter should exist for fast application tests.
