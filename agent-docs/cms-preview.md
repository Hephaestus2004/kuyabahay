# CMS deployment

The CMS is available at `/admin`. Production authentication is checked by the CMS API and uses a secure, HTTP-only session cookie. The production password and session-signing secret are Cloudflare Worker secrets, not part of the frontend bundle or Git repository.

## Run locally

- `npm ci`
- `npm run dev` for the Vite site and its local CMS API at the same origin. The local demo login is `123@123.com` / `123`.
- `npm run build` verifies the production frontend bundle.

Local preview persists content in `.data/cms.json` and uploaded images in `.data/uploads/`. This directory is ignored by Git.

## Production

The Vercel site proxies `/api/*` and `/uploads/*` to the `kuyabahay-cms` Cloudflare Worker. The Worker stores CMS content in its dedicated D1 database and uploaded images in its dedicated R2 bucket. Apply the SQL migration with `wrangler d1 migrations apply kuyabahay-cms --remote --config worker/wrangler.jsonc`, then deploy with `wrangler deploy --config worker/wrangler.jsonc`. Set `ADMIN_PASSWORD` and `SESSION_SECRET` as Worker secrets; never commit their values.

Public visitors can read published listings, articles and contact details and submit inquiries or newsletter signups. Drafts, inquiries, subscriber lists, CMS edits and uploads require a valid admin session. The admin API uses revision checks to avoid overwriting concurrent edits.

## What works

- Create, edit, publish, archive, and delete property listings; upload a main image or use an image URL.
- Create, edit, publish, and delete journal articles.
- Edit public phone, WhatsApp, email, and introduction text.
- Read and mark contact-form inquiries.
- View summary counts and use the CMS on mobile.
- Public catalog and journal reflect published content; unpublished content stays out of those views.

The five initial properties are **synthetic sample listings** and remain labeled as such until replaced with verified inventory.

## Remaining operational notes

The `123` login and file-backed store are local-development conveniences only. They are not included in the production bundle or production API. The public contact form saves an inquiry to the admin inbox but does not send an email notification. Export or back up the D1 database and R2 bucket as part of normal operations.
