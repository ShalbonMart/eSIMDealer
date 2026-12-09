# eSIMDealer.net — Temporary Email Service

A standalone **tempmail-only** website for **esimdealer.net**: a free,
receive-only temporary email service. No store, no products, no checkout —
just an instant disposable inbox on `@esimdealer.net`, matching the
eSIMDealer dashboard design (light-blue gradient, blue+green branding).

> ⚠️ **Before it can go live / receive mail, the Cloudflare + NameCheap
> steps in [DEPLOY.md](./DEPLOY.md) must be done** (add zone, change
> nameservers, create KV + paste id, deploy, enable Email Routing with
> catch-all → this Worker).

## Tech Stack

| Part | Tech |
| --- | --- |
| Language | TypeScript |
| Framework | React Router v8 (framework mode, SSR) + React 19 |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) |
| Components | HeroUI v3 (`@heroui/react` + `@heroui/styles`) — Modal, Input, Button, Accordion |
| Icons | lucide-react |
| Mail parsing | postal-mime (in the Worker's `email()` handler) |
| Storage | Cloudflare Workers KV (`MAIL_KV`) — no expiry, mail stays until deleted |
| Deploy target | Cloudflare Workers (`@cloudflare/vite-plugin` + wrangler) |

Adapted from the proven MamunEsim tempmail codebase — tempmail parts only.

## Pages & Routes

| Route | What |
| --- | --- |
| `/` | Tempmail dashboard (homepage): address card, 4 action buttons, inbox + reader |
| `/i/:token` | Private inbox link — `:token` is the address local part (`/i/name` → `name@esimdealer.net`) |
| `/blog` | Simple blog page (guides about temporary email) |
| `/faq` | FAQ (HeroUI Accordion) |
| `/contact` | Contact page |
| `/api/tempmail/inbox` | GET list / GET one (`&id=`) / DELETE one message (JSON) |
| `/api/tempmail/attachment` | GET one stored attachment's bytes (`?address=&id=&index=`, `&download=1` forces download) |

## How it works

- On load, a random USA-style name address (e.g. `jamessmith4821@esimdealer.net`)
  is generated. **Change Email** allows a custom name or a fresh shuffle —
  the domain is fixed to `esimdealer.net` (single source of truth:
  `app/lib/domains.ts` → `BASE_DOMAINS = ["esimdealer.net"]`, no subdomains).
- **Copy Email** copies the address; **Save Link** copies the private link
  (`https://esimdealer.net/i/<name>`) with “Link Copied!” feedback;
  **Delete Email** clears the inbox and generates a fresh address.
- The inbox polls `/api/tempmail/inbox` every 5 seconds (no sounds).
  Mail list supports Select All, Delete Selected and Clear All; the reader
  renders HTML mail in a sandboxed iframe and shows attachments with
  preview / player / View / Download (inline `cid:` images are rewritten
  to the attachment endpoint, so emailed QR codes render).
- Incoming mail: Cloudflare Email Routing catch-all → this Worker's
  `email()` handler (`workers/email.ts`) → parsed with postal-mime →
  stored in `MAIL_KV` under `inbox:<address>` (newest first, max 50);
  attachment bytes under `att:<address>:<messageId>:<index>`
  (≤8 MB each, ≤12 MB/message, max 10).
- **No auto-delete.** Mail stays in KV until the user deletes it — no
  `expirationTtl` on any KV write (`app/lib/mail-store.ts`). (v4, 2026-12-09:
  the 7-day auto-delete was removed; mail stored before v4 keeps the expiry
  it was written with.)
- Dark mode works via the sun/moon toggle in the header (light is the
  default, per the design); the choice persists in localStorage.

## Project structure

```
app/
  routes.ts                     # route config
  routes/home.tsx               # /  (tempmail dashboard + below-dashboard sections)
  routes/inbox.tsx              # /i/:token private link
  routes/blog.tsx  faq.tsx  contact.tsx
  routes/api.tempmail.inbox.ts  # inbox JSON API
  routes/api.tempmail.attachment.ts
  components/site.tsx           # Logo, Header (nav + theme toggle), Footer
  components/tempmail.tsx       # the tempmail dashboard app
  components/mascot.tsx         # Milo, the envelope mascot (empty-inbox state)
  components/home-sections.tsx  # How-it-works + inbox-ready sections (homepage)
  lib/domains.ts                # tempmail domains — SINGLE SOURCE OF TRUTH
  lib/tempmail.ts               # address gen, private links, recents, types
  lib/mail-store.ts             # KV storage format (no expiry)
  lib/cloudflare-env.ts         # Worker env bindings (MAIL_KV) + RR context
workers/app.ts                  # Worker entry: SSR fetch + email handler
workers/email.ts                # Email Routing handler (postal-mime → KV)
wrangler.jsonc                  # Worker name: esimdealer-net; MAIL_KV (PLACEHOLDER id!)
DEPLOY.md                       # Cloudflare/NameCheap steps still owed
```

## Local development

```bash
npm install
npm run dev          # http://localhost:5173 (inbox API returns empty without KV)
npm run typecheck    # react-router typegen + tsc --noEmit
npm run build        # production build (client + server)
npm run start        # wrangler dev preview of the build
npm run deploy       # build + wrangler deploy (after DEPLOY.md steps)
```
