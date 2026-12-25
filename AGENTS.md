# Cloudflare deployment

The production CMS Worker belongs to Cloudflare account `joshdantes04@gmail.com` (`181e2d47b616b033c14cb398e3569e7f`). Always use `worker/wrangler.jsonc` for Wrangler commands; its `account_id` is pinned to the destination. Never deploy the CMS Worker to TKSWeb (`66ea621e048c5e3cac90656fad207fb3`). Keep the old TKSWeb Worker, D1 database, and R2 bucket for rollback until the user explicitly authorizes deletion.
