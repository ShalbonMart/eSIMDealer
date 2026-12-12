import type { Route } from "./+types/api.tempmail.inbox";
import { workerEnvContext } from "~/lib/cloudflare-env";
import {
  attachmentUrlFor,
  deleteFromInbox,
  normalizeAddress,
  readInbox,
  rewriteInlineReferences,
} from "~/lib/mail-store";
import type { InboxResponse, StoredMessage, TempMessage } from "~/lib/tempmail";
import { canAccessAddress, canModifyAddress } from "~/lib/auth";

/**
 * GET /api/tempmail/inbox?address=<local>@<any configured tempmail domain>
 *   → { address, messages: [{ id, from, subject, date, snippet, … }], updatedAt }
 *
 * Address validation (in mail-store.normalizeAddress) accepts any domain
 * from the shared TEMPMAIL_DOMAINS list (app/lib/domains.ts); addresses on
 * other domains are rejected with 400.
 *
 * GET /api/tempmail/inbox?address=…&id=<message id>
 *   → { address, message: { …, body (full text), html }, updatedAt }
 *
 * DELETE /api/tempmail/inbox?address=…&id=<message id>
 *   → { address, deleted, count, messages: […summaries], updatedAt }
 *   Removes the message from the KV list for that address (address is
 *   validated against TEMPMAIL_DOMAINS exactly like GET — other domains
 *   get 400). A POST with the same params (query string, form data or
 *   JSON body) is accepted too, for clients that cannot send DELETE.
 *
 * Messages are written by the Cloudflare Email Worker handler
 * (workers/email.ts) into the MAIL_KV namespace under `inbox:<address>`
 * whenever Email Routing delivers mail for @esimdealer.net.
 *
 * If the MAIL_KV binding is missing (local dev before setup, or the
 * namespace id was never pasted into wrangler.jsonc), this returns an
 * EMPTY inbox — it never crashes and never fakes messages.
 */

function toSummary(m: StoredMessage): TempMessage {
  return {
    id: m.id,
    from: m.from,
    subject: m.subject,
    preview: m.snippet,
    snippet: m.snippet,
    body: "",
    html: null,
    hasHtml: Boolean(m.html),
    hasAttachments: (m.attachments?.length ?? 0) > 0,
    attachmentCount: m.attachments?.length ?? 0,
    receivedAt: m.date,
    date: m.date,
    read: false,
  };
}

function toFull(m: StoredMessage, address: string, shareKey?: string | null): TempMessage {
  const keySuffix = shareKey ? `&k=${encodeURIComponent(shareKey)}` : "";
  let html = m.html
    ? rewriteInlineReferences(m.html, address, m.id, m.attachments ?? [])
    : m.html;
  // v20: when this read is authorised by a share-access link, the
  // attachment URLs inside the HTML (rewritten at intake, without any
  // key) need the key too, or inline images would 403 for link holders.
  if (html && shareKey) {
    html = html.replace(/(\/api\/tempmail\/attachment\?[^"'\s<]+)/g, (u) =>
      u.includes("&amp;") ? `${u}&amp;k=${encodeURIComponent(shareKey)}` : `${u}${keySuffix}`,
    );
  }
  return {
    ...toSummary(m),
    body: m.text,
    // Re-run the inline-image rewrite at read time: mail stored before a
    // rewrite improvement (e.g. bare-filename QR references) gets fixed
    // here even though its stored HTML predates the fix. Idempotent.
    html,
    // Every attachment carries a ready URL for the attachment endpoint;
    // entries that were too large to store get an empty URL (the UI
    // renders them as unavailable from their `stored` flag).
    attachments: (m.attachments ?? []).map((meta, index) => ({
      ...meta,
      url: meta.stored ? attachmentUrlFor(address, m.id, index) + keySuffix : "",
    })),
  };
}

const noStore = { headers: { "Cache-Control": "no-store" } };

export async function loader({ request, context }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const address = normalizeAddress(url.searchParams.get("address"));
  const updatedAt = new Date().toISOString();

  if (!address) {
    return Response.json(
      { address: "", messages: [], updatedAt, error: "invalid address" },
      { status: 400, ...noStore },
    );
  }

  // v3 security rule: an address claimed by an account is owner-only.
  // v20: a valid share-access key (?k=) also grants READ access here;
  // the DELETE action below deliberately never passes a key.
  const shareKey = url.searchParams.get("k");
  {
    const env = context.get(workerEnvContext);
    if (!(await canAccessAddress(request, env, address, shareKey))) {
      return Response.json(
        {
          address,
          messages: [],
          updatedAt,
          error: "This address is saved to an account. Log in as its owner to read it.",
          claimed: true,
        },
        { status: 403, ...noStore },
      );
    }
  }

  let messages: StoredMessage[] = [];
  try {
    const env = context.get(workerEnvContext);
    if (env?.MAIL_KV) {
      messages = await readInbox(env.MAIL_KV, address, env.DB);
    }
  } catch {
    // Binding/context unavailable — graceful empty inbox (local dev).
    messages = [];
  }

  const id = url.searchParams.get("id");
  if (id) {
    const found = messages.find((m) => m.id === id);
    if (!found) {
      return Response.json(
        { address, message: null, updatedAt, error: "message not found" },
        { status: 404, ...noStore },
      );
    }
    return Response.json({ address, message: toFull(found, address, shareKey), updatedAt }, noStore);
  }

  const body: InboxResponse = {
    address,
    messages: messages.map(toSummary),
    updatedAt,
  };
  return Response.json(body, noStore);
}

/**
 * DELETE (or POST) /api/tempmail/inbox — delete one message from an inbox.
 * Params (address + id) may come from the query string, form data, or a
 * JSON body. The address is validated with the same normalizeAddress used
 * by GET, so unconfigured domains are rejected with 400.
 */
export async function action({ request, context }: Route.ActionArgs) {
  const updatedAt = new Date().toISOString();

  if (request.method !== "DELETE" && request.method !== "POST") {
    return Response.json(
      { address: "", deleted: false, count: 0, messages: [], updatedAt, error: "method not allowed" },
      { status: 405, ...noStore },
    );
  }

  const url = new URL(request.url);
  let addressRaw = url.searchParams.get("address");
  let id = url.searchParams.get("id");

  if (!addressRaw || !id) {
    try {
      const contentType = request.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const body = (await request.json()) as { address?: unknown; id?: unknown };
        if (!addressRaw && typeof body.address === "string") addressRaw = body.address;
        if (!id && typeof body.id === "string") id = body.id;
      } else if (
        contentType.includes("application/x-www-form-urlencoded") ||
        contentType.includes("multipart/form-data")
      ) {
        const form = await request.formData();
        if (!addressRaw) addressRaw = form.get("address") as string | null;
        if (!id) id = form.get("id") as string | null;
      }
    } catch {
      // Unreadable body — fall through to validation errors below.
    }
  }

  const address = normalizeAddress(addressRaw);
  if (!address) {
    return Response.json(
      { address: "", deleted: false, count: 0, messages: [], updatedAt, error: "invalid address" },
      { status: 400, ...noStore },
    );
  }

  // v3 security rule: claimed addresses can only be modified by their owner.
  // v20: Public Access / share links are read-only — writes always use
  // the owner-only rule, never the read rule.
  {
    const env = context.get(workerEnvContext);
    if (!(await canModifyAddress(request, env, address))) {
      return Response.json(
        {
          address,
          deleted: false,
          count: 0,
          messages: [],
          updatedAt,
          error: "This address is saved to an account. Log in as its owner to change it.",
          claimed: true,
        },
        { status: 403, ...noStore },
      );
    }
  }
  if (!id) {
    return Response.json(
      { address, deleted: false, count: 0, messages: [], updatedAt, error: "missing message id" },
      { status: 400, ...noStore },
    );
  }

  let messages: StoredMessage[] = [];
  let deleted = false;
  try {
    const env = context.get(workerEnvContext);
    if (env?.MAIL_KV) {
      const before = await readInbox(env.MAIL_KV, address, env.DB);
      deleted = before.some((m) => m.id === id);
      messages = await deleteFromInbox(env.MAIL_KV, address, id, env.DB);
    }
  } catch {
    // Binding/context unavailable — nothing to delete (local dev).
    messages = [];
    deleted = false;
  }

  return Response.json(
    {
      address,
      deleted,
      count: messages.length,
      messages: messages.map(toSummary),
      updatedAt,
    },
    noStore,
  );
}
