# Kuya Bahay: live website roast and repair plan

**Inspected:** 26 December 2026 | [Public Vercel deployment](https://kuyabahay.vercel.app/) | **Status:** proposal, not implemented

**The roast:** Desktop makes you scroll through eight screens of introduction to find a house. Mobile gets straight to the point, then offers a home with 100,000,000,000,000,000 bedrooms. The mortgage calculator gives you the first month interest-free. The skyline footer is the one piece of theatre worth keeping.

**Decision:** Give buyers one front door, one trustworthy inventory source and one obvious way to reach a person. Keep the red and blue identity, the folder motif and the interactive skyline. Remove the mandatory performance between arrival and browsing. Fix the data before giving it a larger stage.

## 1. Evidence and limits

Playwright inspected the public deployment, not localhost. Measurements below are rendered browser text, link destinations, network responses and CSS pixel positions. Desktop was 1280 x 720; the mobile homepage was 390 x 844. The screenshot could not be visually reviewed. Treat the visual specification below as a proposal, not a pixel audit. No messages, bookings, admin edits or production data changes were made. The local detector counts are not live accessibility findings.

| Priority | Live evidence | Buyer impact and required outcome |
| --- | --- | --- |
| P0 | [Home](https://kuyabahay.vercel.app/) on mobile promoted `testings` at PHP 1,000,000,000,000,000,000,000. [Properties](https://kuyabahay.vercel.app/properties) also showed `test property`, `1e+21 sqm` and a `test` area. | A polished card makes bad data more convincing. Stop unreviewed inventory reaching any public surface, including filter choices. |
| P0 | [Calculator](https://kuyabahay.vercel.app/calculator), default inputs, Calculate: PHP 4M principal at 7.5% for 15 years. Row 1 showed PHP 0 interest and PHP 37,080 principal. Row 2 interest rose to PHP 76. | The breakdown is wrong even if the monthly headline looks right. Correct or withhold the schedule before promoting the tool. |
| P0 | An earlier homepage request to `/api/cms` returned HTTP 500. The mobile recheck recorded two 200s. The count changed from 100 to 102 as data arrived. | Do not declare a permanent outage or infer the origin of the first 100 records. Trace first paint, caching and refresh; no unverified inventory should flash before the response. |
| P1 | Desktop `/` opened with `Find your dream property with us` and `Scroll to open`. The main catalog started at y=5,760. Mobile already had Browse at y=290 and Talk at y=356 before the data settled. | Desktop makes the buyer learn an animation. Start from the mobile action hierarchy. The 5,760px measurement is the catalog position, not a claim that no earlier shortcut ever appears. |
| P1 | `/properties` displayed `Find your perfect home`, `Find a place that fits`, then `Places worth a closer look.` The first article began at y=870. A stray `+` appeared above Search. | Three introductions and no property in the first 720px. Use a single heading, compact controls and visible results. |
| P1 | The first three [map](https://kuyabahay.vercel.app/map) sidebar links, including the Nuvali home, all targeted `/properties`. Desktop navigation included Map, but the mobile menu markup omitted it. | Selecting a home throws the buyer back into the entire inventory. Preserve the exact listing and expose the same destinations across devices. |
| P1 | [Privacy](https://kuyabahay.vercel.app/privacy-policy) explicitly says it is a working placeholder. The footer says `Demo build`. [Contact](https://kuyabahay.vercel.app/contact) presents phone, WhatsApp, email and a form. | Keep demo disclosure until the owner signs off on inventory, recipients and policies. Presence of links does not prove delivery. |

**Corrections to the earlier review:** The footer Browse link resolves to `/properties`, not a broken empty URL. Keep it. The mobile homepage does not impose the desktop intro. No newsletter was observed on `/`; do not spend landing-page time fixing an unrelated legacy form. The live data failure is intermittent in these observations, not a proven backend diagnosis.

## 2. Release blockers first

### Inventory and CMS reliability

1. **Content owner:** Export a review list of public records and their IDs, including flagged examples, demo flags, image availability and last review date. Confirm which are real. With approval, move test records to drafts, preserving a rollback record. Do not delete inventory, auto-rewrite prices or assume every listing containing `test` is fake.
2. **Backend:** Inspect the production public response, local initial state and cache separately. Trace the Vercel `/api/cms` route to its configured service; correlate status, timings and redacted request IDs. Check why the page requested data twice. Share in-flight reads where appropriate. Do not log inquiry data or secrets.
3. **Publication rules:** Enforce eligibility at the public API and on publication, not just in React. Require published, non-demo, reviewed records with an ID, meaningful title, supported transaction/type, area or city, valid photo and a positive, precisely representable PHP price. Agree limits for area, price and counts with the owner. Reject non-finite/unsafe values and negative or fractional room counts. Allow zero bedrooms for studios; omit irrelevant room fields for lots. Flag outliers for review rather than guessing corrections. Drafts can remain incomplete.
4. **Existing records:** Dry-run the policy against current inventory before switching it on. Review exclusions with the owner. Apply the same rules to hero, cards, details, map, comparison, counts, WhatsApp links and filter options. Avoid breaking legitimate older records lacking a newly introduced review field.
5. **Client:** Distinguish loading, success, empty, stale and error. Never substitute seed inventory for failure. Invalidate old demo caches, ignore late responses and prevent stale selections from opening unpublished listings. Only show last-known data if its source, freshness and continued publication can be established; otherwise show Retry and Contact.
6. **Verify:** On cold load, warm reload, tab refocus, slow response, 500, timeout and recovery, record visible IDs and count before and after settlement. No demo flash, no false zero, no duplicate rows. Reverse any accidental exclusions by correcting the review status, not by disabling all checks.

### Mortgage schedule

For each month start from the previous closing balance. Interest = opening balance times annual rate divided by 12 (rate as a fraction). Principal = payment minus interest, capped at remaining balance. Closing balance = opening balance minus principal. Use one calculation for the summary and the first 12 rows. Define rounding at display boundaries and reconcile the final payment. Handle zero interest without division by zero. Reject down payment above price rather than silently changing it.

| Default example, nearest peso | Opening | Interest | Principal | Closing |
| --- | ---: | ---: | ---: | ---: |
| Month 1 | 4,000,000 | 25,000 | 12,080 | 3,987,920 |
| Month 2 | 3,987,920 | 24,924 | 12,156 | 3,975,764 |

Test the full 180 months, not just the preview: principal sums to the loan, ending balance reaches zero within the rounding policy, interest agrees with the summary. Include zero rate, fully paid property, changed presets, maximum term and invalid inputs. Clearly label estimates, fee assumptions and rate sources; do not imply lender approval.

## 3. Standard landing page

**Primary job:** A Philippine buyer can see a credible home, compare its price and location, open details or reach Kuya Bahay without an account. One semantic page, one H1, one set of content rules. Layout changes with width, not the product being offered.

| Order | Desktop | Mobile |
| --- | --- | --- |
| 1. Header | Logo left; Properties, Map, Calculator, Blog, About; Compare and Contact clearly available. Theme is a utility. | Logo, Contact and menu. Same destinations, keyboard-operable menu, Escape closes and restores focus. |
| 2. Hero | Two columns: short buyer promise and actions on the left, one genuine property photograph with price, location and title on the right. | Stack headline, sentence, both actions and the same featured property. Price and location stay close to the image, not below a long description. |
| 3. Featured homes | Show up to two additional eligible homes, then View all properties. Total maximum three including hero. | Single column. Do not repeat the hero as card one. No horizontal carousel required. |
| 4. Human help | One short prompt and Contact link. Use approved service areas or a real introduction only if supplied. | Same content, no floating control covering links. |
| 5. Skyline | Existing full-width interactive footer and legal bar. | Same footer, native vertical scrolling and usable links. |

**Proposed copy**

- H1: **Find a place to call yours.** Keep the current mobile line instead of three variations on desktop.
- Supporting sentence: **Browse homes and lots in the Philippines, or ask Kuya Bahay about a viewing.**
- Primary: **Browse properties** links directly to `/properties`. Secondary: **Talk to Kuya Bahay** links to `/contact`. Both are ordinary links available at first paint, independent of CMS readiness.
- Card: **View property** opens the specific listing. **Ask about this property** carries its ID and title. Never offer a booking confirmation when only an inquiry is supported.
- Help: **Not sure where to start? Tell Kuya Bahay your preferred area and budget.** No invented testimonials, response times or verification badges.

**Interaction:** Retain a folder edge as a static frame around the featured photograph. If animated, reveal the edge once for 180-240ms without moving the CTA or hiding text. No scroll timeline, input interception, cooldown, forced scroll position, cursor lens, pulsing gradient or mandatory dialog. Reduced motion uses the final frame. Remove obsolete listeners and offscreen animation assets, not just their visibility.

**Content rules**

| State | Render |
| --- | --- |
| Loading | Header, headline and both links immediately. Reserve a stable media aspect ratio; announce loading once. No guessed price or count. |
| One to three eligible featured homes | First by editorial order, then stable ID as a tie-breaker. Show remaining unique homes only. Include sale/rent and rental period when known. |
| More than three | Cap at three unique homes. Full inventory, filters and pagination belong on `/properties`, not duplicated on `/`. |
| No featured, other listings available | Keep Browse and Contact; use a brand illustration or text-only hero. Do not promote an unfeatured home without approval. |
| No published inventory | Say `No properties are listed right now.` Offer Contact. Hide empty feature rows. |
| Service unavailable | Say `We couldn't load properties.` Provide Retry and Contact. Neither sample homes nor a false empty result. |
| Image fails or item is withdrawn | Use a neutral fallback for a failed image; remove withdrawn content and inquiry actions. Offer a return to results. |

**Layout targets:** Maximum content width 1184px. Use 20px mobile gutters, 32px tablet and 48px desktop where space allows. Use a 4/8/12/16/24/32/48/64px spacing scale. Switch to two columns only when both fit without truncating a price. Use a 4:3 photo with a reserved space, readable caption outside the photo and no text dependent on image contrast. At 1280 x 720 both actions and the featured price/location should be visible without scroll. At 390 x 844 show both actions and the first featured summary when available. At 320px or high zoom prioritize correct wrapping over forcing a viewport fit.

## 4. Standard color and typography system

Keep the existing navy, royal blue and red identity. Use semantic CSS custom properties on public routes instead of names like `--green` for blue. These are proposed values, not a claim that every current page uses them.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--page` | `#FFFFFF` | `#091638` | Page background |
| `--surface` | `#FFFFFF` | `#122143` | Cards, forms, menu |
| `--surface-soft` | `#F1F5FF` | `#102B61` | Selected panels, quiet sections |
| `--text` | `#122143` | `#FFFFFF` | Headings, body, prices |
| `--text-muted` | `#53627B` | `#B6C6DE` | Location, labels, secondary facts |
| `--action` | `#153E96` | `#91B9FF` | Primary button, links, selected state |
| `--on-action` | `#FFFFFF` | `#091638` | Text on primary button |
| `--action-hover` | `#102B61` | `#B6C6DE` | Hover/pressed background |
| `--accent` | `#B71931` | `#FF98A5` | Restrained brand emphasis, not every CTA |
| `--control-border` | `#71819B` | `#91B9FF` | Necessary control boundaries |
| `--focus` | `#153E96` | `#91B9FF` | Outer focus ring with a contrasting inner gap |
| `--brand-navy` | `#102B61` | `#102B61` | Fixed dark brand surfaces with white text |
| `--error` | `#B71931` | `#FF98A5` | Error message plus text/icon, never color alone |
| `--success` | `#146447` | `#86E4BB` | Confirmed success plus text/icon only |

**Contrast checks:** White on royal blue is 9.72:1. Slate on soft blue is 5.66:1. Dark theme action text on its button is 8.95:1. Light control border against soft blue is 3.62:1. These are flat-color calculations, not a substitute for browser checks on actual backgrounds. Require 4.5:1 normal text, 3:1 large text and essential UI boundaries. Verify hover, disabled legibility, focus and error states in both themes. Use a white or navy separation ring when the focus color matches the control.

**Rules:** One solid primary action per group. Secondary action uses an outline or underlined link. Remove animated gradients from controls. Do not recolor photography, map tiles or the skyline illustration. Preserve yellow Condo pins and matching legend, plus distinguishable House/Lot labels. Separate functional status colors from brand accents. Scope changes to public pages, not admin.

**Type:** Use Bricolage Grotesque, already part of the landing identity, with system sans fallback. Verify font loading and peso glyphs. Use 40-64px H1, 28-40px H2, 20-24px card title, 16-18px body and inputs, 14px minimum supporting copy. Use tabular figures for amounts and schedules. Body line height around 1.5. Let headings wrap. No competing global heading overrides.

**Migration:** Introduce the token set in the public stylesheet; migrate header, buttons, forms and cards first, then secondary routes. Inventory literal values and legacy variables before removing them. Compare both themes per route, including inherited footer styles. Keep exceptions scoped and named. Do not globally replace hex values across artwork or admin styles.

## 5. Preserve the skyline footer

- Keep `SkylineFooter`, logo, link groups, illustration, day/sunset/night states, drifting scene and plain blue legal bar at the very bottom. Preserve the current scene height and content placement. Do not reintroduce a logo paragraph or slider.
- Keep whole-footer pointer interaction, normal cursor, clickable links and vertical touch scrolling. No overlay should intercept taps or keyboard focus. Preserve reduced motion.
- Freeze a before/after desktop and mobile baseline for each sky state. Leave scene colors local. If an actual contrast failure is measured, adjust only the text backing or foreground needed for readability, not the artwork.
- Verify Browse, Calculator, Contact, phone, email, Privacy and Terms destinations. Update demo disclosure and contact values only after owner approval; never disguise a demo as production.

## 6. Complete the buyer journey

1. **Catalog:** Replace repeated headlines with `Properties` and a compact count. Remove the literal `+`. Keep search, area and budget prominent. Group type and other secondary controls under More filters on small screens. Keep sort, Standard/Grid and page size discoverable. Provide Clear filters and meaningful zero-results copy. Target the first card starting within 550px on a 1280 x 720 screen.
2. **State:** Store query, filters, sort, view, page size and page in URL parameters. Reset page on filter changes; preserve results on Back. Previous/Next returns to the catalog heading. Standard stays two columns desktop/tablet, one mobile. Grid stays three medium, four wide, two mobile; use native pressed buttons. Verify actual computed columns, not class names.
3. **Detail and comparison:** Confirm whether a deployed ID-based detail route exists before wiring links. Reuse it or implement `/properties/:id`, reserving `/properties/compare`. Link photo/title from hero, catalog, compare, map popup and sidebar. Show gallery, price, type, area, relevant facts and a clear inquiry action. For withdrawn IDs show an unavailable state. Compare up to three, explain the limit and support removing an item.
4. **Map:** Keep approximate-location disclosure, attribution, gestures and legend. Derive plotted counts from usable locations; distinguish unmapped listings. Never label arbitrary results as nearby. Selecting a listing opens that same record, not a fresh unfiltered search.
5. **Contact:** Pass a validated listing ID, display its title near the form and retain the ID through the inbox. Provide visible labels, autocomplete, field-level errors, submit progress, duplicate-submit protection and a live confirmation only after acceptance. Keep entered data on failure and offer approved phone/email alternatives. Test submissions in staging, not against public recipients.
6. **Trust:** Owner must confirm delivery channels and supply approved Privacy, Terms and applicable cookie language. Explain who receives inquiries and what happens next. Avoid promises about timelines, availability or verification without evidence. Keep the site marked as a demo until these are resolved.

## 7. Implementation sequence

Paths are starting points relative to the repository. Compare the deployed revision with the working tree before assuming behavior matches. Each phase should be independently reviewable.

| Phase | Work and likely files | Exit gate |
| --- | --- | --- |
| 0. Baseline | Record deployment revision, cold/warm requests, mobile and desktop captures, feature IDs, focus order and footer states. | Reproducible baseline; no live data edits. |
| 1. Correctness | Review `src/adapters/localCmsStore.ts`, `worker/src/index.ts`, `src/presentation/Admin.tsx` and `pages.tsx` calculator. Audit public eligibility and math separately. | Approved records only, outage tests pass, schedule matches independent examples. |
| 2. Foundations | Public `styles.css`, `publicCms.css`, `pages.tsx` header and `App.tsx` routing. Isolate `skylineFooter.css` from inherited changes. | Theme, type, focus and shared navigation work on a preview. |
| 3. Landing | `PropertyIntro.tsx`, `PublicCmsPages.tsx`, `App.tsx`. Replace desktop gate and mobile duplication with one page. Review `/home` and existing `#properties` links; preserve useful deep links and avoid two different homepages. | First-screen targets pass with 0, 1, 3 and many eligible listings. |
| 4. Discovery | `PublicCmsPages.tsx`, `PropertyMap.tsx`, `pages.tsx`, comparison and contact adapters. | Search to detail to inquiry preserves the same listing; Back restores results. |
| 5. Release | Approved copy, visual regression, accessible interaction checks, preview and production smoke tests. | Owner signs off on data, recipients and policies; no unresolved launch blockers. |

## 8. Verification and rollout

Run `npm run build` for type checking and bundling. A build alone is not a browser test. Add repeatable calculator and eligibility tests, then exercise the production-like preview with controlled fixtures. Do not assume a test script exists.

| Check | Pass condition |
| --- | --- |
| Layout | 320 x 568, 390 x 844, 768 x 1024, 1280 x 720 and 1440 x 900; no page-level horizontal overflow, clipped prices, overlapping controls or hidden CTA. Test long locations, 200% zoom and both themes. |
| Input | Keyboard-only navigation, visible focus, skip link, menu Escape and focus return. Touch controls target 44px where practical. Mouse wheel, trackpad, Page Down and touch remain native. |
| Accessibility | One H1, logical headings, useful alt text, named dialogs if retained, announced errors and counts, readable focus and labels. Check reduced motion and screen reader behavior manually. |
| Data | Staging fixtures cover invalid values, missing photos, slow and failed requests, empty results, stale IDs and retry. No sample flash, misleading count or inquiry for an unavailable property. |
| Conversion | Browse and Contact accessible immediately. Open from catalog and map, compare, return, inquire in staging, and confirm correct listing in inbox. No duplicate submission. |
| Performance | Prioritize one responsive hero image; lazy-load below-fold media and avoid loading map code on home where feasible. Target LCP <= 2.5s, CLS <= 0.1 and INP <= 200ms at the 75th percentile when field data exists. Lab checks are proxies. |
| Footer | Compare all three sky states at desktop and mobile; verify normal cursor, touch scroll, every link, legal bar, reduced motion and contrast. |

**Rollout:** Review a preview deployment with the content owner. Release data guards and calculator corrections independently from presentation changes. Record the previous known-good deployment. After release repeat cold and warm reads on the public URL and check both viewport sizes. Monitor CMS error rate, listing availability and inquiry failures. If permitted, compare Browse clicks, detail opens and successful inquiries against baseline without recording message contents or personal details.

**Rollback:** Revert the affected presentation release if navigation, footer interaction or layout regresses. Keep publication safeguards in place. If data or schedule correctness is uncertain, temporarily withhold the affected results and provide an honest unavailable state. Never restore invalid inventory to make the catalog look populated.

**Definition of done:** A buyer can open the homepage, identify an actual property and its price, browse or reach a person immediately, and inquire about the same listing without losing context. The calculator reconciles, the footer still behaves like Kuya Bahay, and no part of the journey depends on watching an animation.
