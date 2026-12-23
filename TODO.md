# Kuya Bahay — client preview and follow-up

## Client-preview MVP (current scope)

- [x] Show Kuya Bahay branding, navigation, and a direct browse action on the first mobile screen.
- [x] Keep the map-and-folder idea without trapping touch scrolling; support reduced motion.
- [x] Put sample listings ahead of optional mobile filters; show price, type, area, and bedrooms.
- [x] Make price filtering, sorting, and two-property comparison work with sample data.
- [x] Mark sample homes and prices as illustrative, and avoid claiming a booking or inquiry was sent.
- [x] Keep the calculator usable for estimates, with a lender-confirmation caveat.
- [ ] Review the preview with the client and collect approved copy, branding, and real business details.

## Before a public launch

- [ ] Replace illustrative listings, photos, prices, and descriptions with client-approved inventory. Add real listing detail pages and published/reserved/sold states.
- [ ] Obtain the confirmed phone/WhatsApp number and email; set `VITE_KUYA_PHONE` and `VITE_KUYA_EMAIL` (see `.env.example`). Verify all listing-specific contact links.
- [ ] Connect the inquiry form to a real delivery method, with validation, consent/privacy wording, error and success states, and spam protection. Do not treat an email draft as a submitted inquiry.
- [ ] Replace placeholder privacy, terms, and cookie copy with client-approved legal text before collecting visitor data.
- [ ] Decide whether the newsletter is needed; if so, add a provider, consent, unsubscribe, and confirmation flow.
- [ ] Build authenticated admin listing management and image storage, or explicitly choose a simpler client-maintenance workflow.
- [ ] Complete content and accessibility review: real 320px/390px touch devices, keyboard, screen reader, reduced motion, contrast, and cross-browser behavior.
- [ ] Configure hosting, environment values, domain, analytics consent, and deployment checks.

## Optional after the core buyer flow works

- [ ] Add property-map pins only after listings have verified coordinates; otherwise keep the map marked unavailable.
- [ ] Publish real blog guides and neighborhood content; avoid an empty-category experience.
- [ ] Consider persistent shortlists and richer property comparison if client research supports them.
- [ ] Add more calculator context (fees, taxes, affordability assumptions) after reviewing figures with the client.

The preview intentionally does not accept bookings, sign-ins, newsletter subscriptions, or personal inquiry details without the necessary providers and confirmed client information.
