# DEPLOY — esimdealer.net

## v3 (accounts + saved addresses + mobile pass + refresh bug fix) — deploy steps

Status: v1/v2 below are DONE and the site is LIVE. v3 adds user
accounts on Cloudflare D1. The D1 database is ALREADY CREATED:

- **D1 database:** `esimdealer-net-db`
- **Database ID:** `1e3c2caf-a757-4cce-86a8-6a896d678309` — already
  pasted into `wrangler.jsonc` → `d1_databases[0].database_id`
  (binding `DB`). Nothing to paste.
- **Tables:** `users` / `sessions` / `saved_addresses` AUTO-CREATE on
  first use (`CREATE TABLE IF NOT EXISTS` in `app/lib/auth.ts`) —
  the Git deploy only runs `wrangler deploy`, no migration step is
  required. The same schema is in `migrations/0001_auth.sql` if you
  ever want to run it manually
  (`wrangler d1 migrations apply esimdealer-net-db`).

Deploy = commit + push to GitHub (`ShalbonMart/eSIMDealer`, main) —
Cloudflare's Git integration rebuilds and deploys the Worker
automatically, exactly like v1/v2.

After deploy, verify:
1. Sign up at `/signup`, log out, log back in — the address you opened
   while logged in appears under "My Saved Addresses".
2. Open that saved address's inbox in a private window while logged
   out — it must show "This address is private" (the API returns 403).
3. Refresh the homepage several times — the email address must NOT
   change (v3 bug fix: it is persisted in the `esd_current_address`
   cookie and restored by the page loader).
4. Check the site on a phone (~375px): no sideways scrolling, the
   action buttons are a 2×2 grid, the ☰ menu holds nav + Log in/Sign Up.

---

## v1 initial setup (DONE 2026-12-09 — kept for reference)

The steps below were completed when the site first went live
(Cloudflare zone + NameCheap nameservers, MAIL_KV, GitHub repo,
Worker deploy, custom domains, Email Routing catch-all → Worker).

## Checklist

1. **Add the zone to Cloudflare**
   Cloudflare Dashboard → **Add a site** → `esimdealer.net` → Free plan.

2. **Change nameservers at NameCheap**
   NameCheap → Domain List → `esimdealer.net` → Nameservers → **Custom
   DNS** → paste the 2 nameservers Cloudflare gives in step 1 → Save.
   Wait until the Cloudflare zone shows **Active** (minutes to a few hours).

3. **Create the KV namespace + paste its id**
   ```bash
   npx wrangler kv namespace create MAIL_KV
   ```
   (or Dashboard → Workers & Pages → KV → Create namespace, name `MAIL_KV`.)
   Paste the returned `id` into `wrangler.jsonc` → `kv_namespaces[0].id`,
   replacing `PLACEHOLDER_CREATE_NEW_KV_AND_PASTE_ID_HERE`.
   ⚠️ Do NOT reuse the MamunEsim KV id — this site has its own storage.

4. **Deploy the Worker**
   Push this project to a GitHub repo and connect it in Cloudflare
   (Workers & Pages → Create → Import a repository; build command
   `npm run build`, deploy command `npx wrangler deploy`), or deploy
   directly with `npx wrangler login && npm run deploy`.
   Then connect the custom domain: Workers & Pages → `esimdealer-net` →
   Settings → Domains & Routes → Add → Custom domain → `esimdealer.net`
   (and `www.esimdealer.net` if wanted).

5. **Enable Email Routing + catch-all → this Worker** ⚠️ mail won't arrive without this
   Dashboard → `esimdealer.net` → **Email → Email Routing** → **Enable**
   (Cloudflare auto-creates MX `route1/2/3.mx.cloudflare.net`).
   Then Email Routing → **Routing rules** → **Catch-all address** → Edit →
   Action: **Send to a Worker** → Worker: **`esimdealer-net`** → Save, and
   make sure the catch-all is **on**.
   (Order matters: the catch-all destination picker only lists Workers
   that already have a deployed `email()` handler — so deploy in step 4
   FIRST.)

6. **Test end-to-end**
   Send a mail from a personal account (Gmail etc.) to the address shown
   on the homepage. It should appear in the inbox within ~10–30 seconds.
   Also test the private link (`/i/<name>`) in a private window and an
   email with an attachment / inline QR image.

## Notes

- Mail + attachments stay in KV until the user deletes them — no auto-delete
  (v4 removed the old 7-day KV TTL; mail stored before v4 keeps its old expiry).
- If mail doesn't arrive: Dashboard → Email Routing → **Activity log**
  first (did the mail reach Cloudflare?), then Workers & Pages →
  `esimdealer-net` → **Logs** and look for `[tempmail]` lines.
