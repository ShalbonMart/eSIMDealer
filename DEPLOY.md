# DEPLOY — esimdealer.net (still owed, Cloudflare/NameCheap side)

The code in this project is complete and verified locally, but the site
cannot receive mail or go live until these account-side steps are done.
They need the owner's Cloudflare / NameCheap logins — code alone cannot
do them.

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

- Inboxes + attachments auto-delete after **7 days** (KV TTL 604800s,
  set in `app/lib/mail-store.ts` — matches the "Auto Delete: 7 Days" badge).
- If mail doesn't arrive: Dashboard → Email Routing → **Activity log**
  first (did the mail reach Cloudflare?), then Workers & Pages →
  `esimdealer-net` → **Logs** and look for `[tempmail]` lines.
