# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript, with a framework-independent application core and replaceable adapters documented in `agent-docs/`.

## Users

Primary users are property buyers browsing from the Philippines who want to discover suitable listings and contact Kuya Bahay directly without creating an account.

Secondary users are Kuya Bahay and future staff who manage listings, respond to inquiries, and maintain public contact information through an authenticated admin workflow.

## Product Purpose

Kuya Bahay is a human-led property website that presents curated listings and helps visitors move from discovery to a direct inquiry or call. Success means a visitor can understand a listing quickly and contact Kuya Bahay with the listing context preserved.

## Positioning

The site is a trusted personal property guide rather than an anonymous marketplace. Its differentiator is the direct, human contact path to Kuya Bahay across the browsing journey.

## Operating Context

Visitors browse on mobile and desktop, search and filter listings, open property details, and choose phone, Messenger/WhatsApp, email, or an inquiry form. Kuya Bahay or a future staff member maintains listings through an admin surface. Listings may later be backed by a different database, CMS, or external feed without changing business rules.

## Capabilities and Constraints

- Public visitors do not need login or an account.
- The first release focuses on property buyers.
- Listings are managed by the client through an admin workflow.
- Visitors can contact Kuya Bahay directly through phone and Messenger/WhatsApp, with email and inquiry form support.
- Visitors may optionally subscribe to a newsletter; browsing must not be blocked.
- No chatbot, AI assistant, or AI-looking visitor experience is allowed.
- Use hexagonal architecture so UI, database, authentication, storage, contact providers, maps, and analytics remain replaceable adapters.
- Anime.js may be used for restrained presentation motion only; motion must remain performant and respect reduced-motion preferences.
- Exact contact details, listing data, deployment target, admin provider, and newsletter provider remain open until supplied.

## Brand Commitments

- Product name: Kuya Bahay.
- Preserve the reference site's professional real-estate color family while developing an original composition and identity.
- The visual experience should feel personal, trustworthy, and clear rather than like an AI marketplace.

## Evidence on Hand

- Reference website: `https://bahayexpert.com/`.
- Playwright audit covered the reference homepage, property catalog, agents, contact, and calculator routes.
- Real listing data, logo assets, contact details, and final copy have not yet been supplied and must not be fabricated as factual claims.

## Product Principles

1. Make the next useful action obvious: view a listing or contact Kuya Bahay.
2. Preserve human trust at every conversion point.
3. Keep business rules independent from replaceable technology.
4. Show real listing content when available and design honest empty, loading, and error states.
5. Spend motion on orientation and feedback, not decoration.

## Accessibility & Inclusion

Use semantic HTML, keyboard-complete interactions, visible focus states, sufficient contrast, reduced-motion support, descriptive image text, and responsive layouts for mobile visitors.
