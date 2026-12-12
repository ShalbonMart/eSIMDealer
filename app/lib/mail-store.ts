import { TEMPMAIL_DOMAINS, escapeRegExp } from "~/lib/domains";
import type { StoredAttachmentMeta, StoredMessage } from "~/lib/tempmail";
import type { D1Database, MailKVNamespace } from "~/lib/cloudflare-env";

/**
 * Shared KV storage helpers for tempmail inboxes.
 * Used by BOTH the Email Worker handler (workers/email.ts, writes) and
 * the /api/tempmail/inbox route (reads), so the storage format lives in
 * exactly one place.
 *
 * Format: one KV key per recipient address —
 *   key:   `inbox:<lowercase address>`
 *   value: JSON array of StoredMessage, NEWEST first, capped at MAX_MESSAGES.
 *
 * Attachment BYTES live under separate keys (never inside the inbox JSON):
 *   key:   `att:<lowercase address>:<messageId>:<index>`
 *   value: JSON envelope { filename, contentType, data } where data is
 *          the base64 of the raw bytes.
 */

export const MAX_MESSAGES_PER_INBOX = 50;

/**
 * No expiry: mail stays in KV until the user deletes it.
 * KV writes here carry NO expirationTtl (v4, 2026-12-09 — the 7-day
 * auto-delete was removed at the user's request). NOTE: messages stored
 * before v4 keep the expiry they were written with — KV cannot un-expire
 * a key without rewriting it; everything written after v4 never expires.
 */

/** Storage caps for attachments (raw, pre-base64 byte counts). */
export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;
export const MAX_MESSAGE_ATTACHMENT_BYTES = 12 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_MESSAGE = 10;

export function inboxKey(address: string): string {
  return `inbox:${address.trim().toLowerCase()}`;
}

export function attachmentKey(address: string, messageId: string, index: number): string {
  return `att:${address.trim().toLowerCase()}:${messageId}:${index}`;
}

/** Public URL of the attachment endpoint for one stored attachment. */
export function attachmentUrlFor(address: string, messageId: string, index: number): string {
  return (
    `/api/tempmail/attachment?address=${encodeURIComponent(address)}` +
    `&id=${encodeURIComponent(messageId)}&index=${index}`
  );
}

/**
 * Point every inline-image reference in a message's HTML at the stored
 * attachment endpoint, so inline images (carrier eSIM QR codes are the
 * classic case) render in the reader at their proper position. Handles:
 *  - `cid:` references — src="cid:xxx", src='cid:xxx', url(cid:xxx) — with
 *    the Content-ID bare or wrapped in <>, in any letter case;
 *  - bare-filename references (src="qr.png") for inline attachments, which
 *    some mailers emit instead of a Content-ID.
 * Runs at intake (workers/email.ts) AND again when a message is read
 * (api.tempmail.inbox), so mail stored before a rewrite improvement still
 * gets fixed on read. Idempotent: rewritten URLs contain no cid:/filename
 * references anymore.
 */
export function rewriteInlineReferences(
  html: string,
  address: string,
  messageId: string,
  metas: StoredAttachmentMeta[],
): string {
  let out = html;
  metas.forEach((meta, index) => {
    if (!meta.stored) return;
    const url = attachmentUrlFor(address, messageId, index);
    if (meta.contentId) {
      const bare = meta.contentId.replace(/[<>]/g, "").trim();
      if (bare) {
        for (const ref of [`cid:${bare}`, `cid:<${bare}>`]) {
          out = out.replace(new RegExp(escapeRegExp(ref), "gi"), () => url);
        }
      }
    }
    const filename = meta.filename?.trim();
    if (filename && (meta.contentId || meta.disposition === "inline")) {
      out = out.replace(
        new RegExp(`(src\\s*=\\s*["'])${escapeRegExp(filename)}(["'])`, "gi"),
        (_m, p1: string, p2: string) => `${p1}${url}${p2}`,
      );
    }
  });
  return stripBrokenImages(out);
}

/**
 * Remove placeholder <img> tags that carry no image at all — no src, or
 * an empty src. Some senders (eSIM delivery templates are the classic
 * case) merge the QR image only into an attached PDF and leave a src-less
 * <img alt="QR CODE"> placeholder in the body; every client renders that
 * as a broken-image icon. Dropping the tag (and a wrapping anchor left
 * empty by it) keeps the body clean; the real file stays available in
 * the attachments. Legit images always carry a src, so they are safe.
 */
export function stripBrokenImages(html: string): string {
  let out = html.replace(/<img\b[^>]*\bsrc\s*=\s*(""|'')[^>]*>/gi, "");
  out = out.replace(/<img\b(?![^>]*\bsrc\s*=)[^>]*>/gi, "");
  out = out.replace(/<a\b[^>]*>\s*<\/a>/gi, "");
  return out;
}

/** Chunked base64 encode — safe for multi-MB arrays (no argument spreading). */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

/** Base64 decode to bytes. Throws on malformed input — callers catch. */
export function base64ToBytes(data: string): Uint8Array<ArrayBuffer> {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

interface AttachmentEnvelope {
  filename: string;
  contentType: string;
  data: string;
}

/** Write one attachment's bytes to its own KV key as a JSON envelope. */
export async function saveAttachment(
  kv: MailKVNamespace,
  address: string,
  messageId: string,
  index: number,
  filename: string,
  contentType: string,
  bytes: Uint8Array,
): Promise<void> {
  const envelope: AttachmentEnvelope = {
    filename,
    contentType,
    data: bytesToBase64(bytes),
  };
  await kv.put(attachmentKey(address, messageId, index), JSON.stringify(envelope));
}

/** Read one attachment back from KV. Returns null when absent/corrupt. */
export async function readAttachment(
  kv: MailKVNamespace,
  address: string,
  messageId: string,
  index: number,
): Promise<{ filename: string; contentType: string; bytes: Uint8Array<ArrayBuffer> } | null> {
  try {
    const raw = await kv.get(attachmentKey(address, messageId, index));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AttachmentEnvelope>;
    if (typeof parsed.data !== "string") return null;
    return {
      filename:
        typeof parsed.filename === "string" && parsed.filename
          ? parsed.filename
          : `attachment-${index + 1}`,
      contentType:
        typeof parsed.contentType === "string" && parsed.contentType
          ? parsed.contentType
          : "application/octet-stream",
      bytes: base64ToBytes(parsed.data),
    };
  } catch {
    return null;
  }
}

/**
 * Address validation is driven by the shared TEMPMAIL_DOMAINS list
 * (app/lib/domains.ts): an address is valid when its domain is one of the
 * configured tempmail domains. Add a domain there and it is accepted here
 * (and by the inbox API) automatically — no change needed in this file.
 */
const ADDRESS_PATTERN = new RegExp(
  `^[a-z0-9._%+-]+@(?:${TEMPMAIL_DOMAINS.map(escapeRegExp).join("|")})$`,
);

/** Normalise + validate an address on any configured domain. Returns null if invalid. */
export function normalizeAddress(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const address = raw.trim().toLowerCase();
  return ADDRESS_PATTERN.test(address) ? address : null;
}

export function parseStoredInbox(raw: string | null): StoredMessage[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is StoredMessage =>
        typeof m === "object" && m !== null && typeof (m as StoredMessage).id === "string",
    );
  } catch {
    return [];
  }
}

/* D1 mirror: KV is eventually consistent (new mail can take up to ~60s
   to appear at another edge), D1 reads are strongly consistent — so the
   inbox JSON is dual-written to D1 and read from there first. KV stays
   as backup/fallback and for attachment bytes. */
let tableReady = false;
async function ensureTable(db: D1Database): Promise<void> {
  if (tableReady) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS mail_inboxes (address TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL)").run();
  tableReady = true;
}
async function writeMirror(db: D1Database | undefined, address: string, list: StoredMessage[]): Promise<void> {
  if (!db) return;
  try {
    await ensureTable(db);
    await db.prepare("INSERT INTO mail_inboxes (address, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(address) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
      .bind(address.trim().toLowerCase(), JSON.stringify(list), Date.now()).run();
  } catch { /* KV copy still exists */ }
}

export async function readInbox(
  kv: MailKVNamespace,
  address: string,
  db?: D1Database,
): Promise<StoredMessage[]> {
  if (db) {
    try {
      await ensureTable(db);
      const row = await db.prepare("SELECT data FROM mail_inboxes WHERE address = ?")
        .bind(address.trim().toLowerCase()).first<{ data: string }>();
      if (row?.data) return parseStoredInbox(row.data);
    } catch { /* fall through to KV */ }
  }
  try {
    const list = parseStoredInbox(await kv.get(inboxKey(address)));
    if (db && list.length) void writeMirror(db, address, list);
    return list;
  } catch {
    return [];
  }
}

/** Prepend a message (newest first) and cap the list. Returns the new list. */
export async function appendToInbox(
  kv: MailKVNamespace,
  address: string,
  message: StoredMessage,
  db?: D1Database,
): Promise<StoredMessage[]> {
  const existing = await readInbox(kv, address, db);
  const next = [message, ...existing.filter((m) => m.id !== message.id)].slice(
    0,
    MAX_MESSAGES_PER_INBOX,
  );
  await writeMirror(db, address, next);
  await kv.put(inboxKey(address), JSON.stringify(next));
  return next;
}

export async function deleteFromInbox(
  kv: MailKVNamespace,
  address: string,
  id: string,
  db?: D1Database,
): Promise<StoredMessage[]> {
  const existing = await readInbox(kv, address, db);
  const removed = existing.find((m) => m.id === id);
  const next = existing.filter((m) => m.id !== id);
  if (next.length !== existing.length) {
    await writeMirror(db, address, next);
    await kv.put(inboxKey(address), JSON.stringify(next));
    if (removed?.attachments?.length && typeof kv.delete === "function") {
      await Promise.all(
        removed.attachments.map(async (meta, index) => {
          if (!meta.stored) return;
          try {
            await kv.delete(attachmentKey(address, id, index));
          } catch {
            // A leftover attachment key is harmless — never fail the delete.
          }
        }),
      );
    }
  }
  return next;
}

/** Strip HTML tags to a plain-text version (fallback when a mail is HTML-only). */
export function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}

/** One-line snippet for the message list. */
export function makeSnippet(text: string, max = 140): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  return oneLine.length > max ? `${oneLine.slice(0, max - 1)}…` : oneLine;
}
