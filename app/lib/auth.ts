import type { D1Database, WorkerEnv } from "~/lib/cloudflare-env";

/**
 * ── User accounts (v3) ─────────────────────────────────────────────────
 * Email + password accounts backed by Cloudflare D1 (binding `DB`).
 *
 * - Passwords: PBKDF2-SHA256 (WebCrypto), per-user random salt,
 *   100,000 iterations. Plaintext passwords are NEVER stored.
 * - Sessions: a random 32-byte token goes in the `esd_session` cookie
 *   (httpOnly + Secure + SameSite=Lax, 30 days). Only the token's
 *   SHA-256 hash is stored in D1, so a database leak cannot replay
 *   sessions.
 * - Tables auto-create with CREATE TABLE IF NOT EXISTS on first use
 *   (the Git deploy only runs `wrangler deploy` — no migration step),
 *   and the same schema ships as migrations/0001_auth.sql.
 * - Saved addresses: an address in `saved_addresses` is CLAIMED by its
 *   owner — the inbox/attachment APIs then only serve it to that
 *   logged-in user. Unclaimed addresses stay public, exactly like v1.
 */

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}

export const SESSION_COOKIE = "esd_session";
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
const PBKDF2_ITERATIONS = 100_000;

/* ── schema ───────────────────────────────────────────────────────────── */

const SCHEMA_STATEMENTS = [
  // v18: password_hash / salt are NULLABLE and google_id exists, so
  // Google-only accounts (no password) fit the same table. Fresh
  // databases get this shape directly; databases created by v3 keep
  // their NOT NULL columns (SQLite cannot relax that in place) — the
  // guarded ALTER below adds google_id there, and createGoogleUser()
  // falls back to an unusable random hash if a NULL insert is refused.
  `CREATE TABLE IF NOT EXISTS users (
     id TEXT PRIMARY KEY,
     email TEXT UNIQUE NOT NULL,
     name TEXT,
     password_hash TEXT,
     salt TEXT,
     google_id TEXT,
     created_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS sessions (
     token_hash TEXT PRIMARY KEY,
     user_id TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     expires_at INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id)`,
  `CREATE TABLE IF NOT EXISTS saved_addresses (
     user_id TEXT NOT NULL,
     address TEXT UNIQUE NOT NULL,
     created_at INTEGER NOT NULL,
     PRIMARY KEY (user_id, address)
   )`,
  `CREATE INDEX IF NOT EXISTS idx_saved_addresses_user ON saved_addresses (user_id)`,
  // v18: password-reset tokens. Only the token's SHA-256 hash is
  // stored; tokens expire after 1 hour and are single-use (used_at).
  `CREATE TABLE IF NOT EXISTS password_reset_tokens (
     id TEXT PRIMARY KEY,
     user_id TEXT NOT NULL,
     token_hash TEXT NOT NULL,
     expires_at INTEGER NOT NULL,
     used_at INTEGER,
     created_at INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_hash ON password_reset_tokens (token_hash)`,
  `CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user ON password_reset_tokens (user_id)`,
  // v20: share-access links. The owner of a claimed address can mint
  // ONE public access link per address — anyone holding the link can
  // READ that inbox (never delete), even though the address stays
  // claimed/private for everyone else. The token is stored as-is (not
  // hashed) so the owner can re-copy the same link at any time from
  // the dashboard; revoking deletes the row, regenerating replaces it.
  `CREATE TABLE IF NOT EXISTS share_links (
     token TEXT PRIMARY KEY,
     address TEXT UNIQUE NOT NULL,
     user_id TEXT NOT NULL,
     created_at INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS idx_share_links_address ON share_links (address)`,
  // v20: per-address PUBLIC toggle. A row here means the owner flipped
  // "Public Access" ON for that claimed address: its ordinary inbox
  // link then works for anyone (read-only), no token needed. OFF =
  // row absent = owner-only again.
  `CREATE TABLE IF NOT EXISTS public_access (
     address TEXT PRIMARY KEY,
     user_id TEXT NOT NULL,
     created_at INTEGER NOT NULL
   )`,
];

/**
 * Statements that may legitimately fail on some databases (the column
 * or index already exists) — each runs guarded, failures are ignored.
 */
const GUARDED_STATEMENTS = [
  // v3-era databases have no google_id column yet.
  `ALTER TABLE users ADD COLUMN google_id TEXT`,
  // Unique when present; SQLite treats NULLs as distinct, so all the
  // password-only accounts (google_id NULL) coexist fine.
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users (google_id)`,
];

const schemaReady = new WeakSet<object>();

/** Create the auth tables if they do not exist yet (idempotent, cheap after first run). */
export async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaReady.has(db)) return;
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));
  for (const sql of GUARDED_STATEMENTS) {
    try {
      await db.prepare(sql).run();
    } catch {
      /* already applied — e.g. "duplicate column name" on v18 DBs */
    }
  }
  schemaReady.add(db);
}

/* ── crypto helpers ───────────────────────────────────────────────────── */

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

function base64ToBytes(data: string): Uint8Array<ArrayBuffer> {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function randomToken(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return bytesToBase64(buf).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    key,
    256,
  );
  return bytesToBase64(new Uint8Array(bits));
}

/** Hash a new password with a fresh random salt. Returns base64 { hash, salt }. */
export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const hash = await pbkdf2(password, salt);
  return { hash, salt: bytesToBase64(salt) };
}

/** Constant-time password check against a stored base64 hash + salt. */
export async function verifyPassword(
  password: string,
  storedHash: string,
  storedSalt: string,
): Promise<boolean> {
  try {
    const candidate = await pbkdf2(password, base64ToBytes(storedSalt));
    const a = new TextEncoder().encode(candidate);
    const b = new TextEncoder().encode(storedHash);
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  } catch {
    return false;
  }
}

/* ── cookies ──────────────────────────────────────────────────────────── */

export function readSessionToken(request: Request): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === SESSION_COOKIE) {
      const value = part.slice(eq + 1).trim();
      return value ? decodeURIComponent(value) : null;
    }
  }
  return null;
}

export function sessionCookieHeader(token: string): string {
  return (
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; ` +
    `SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}`
  );
}

export function clearCookieHeader(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

/* ── users & sessions ─────────────────────────────────────────────────── */

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  /** Null for Google-only accounts (they have no password). */
  password_hash: string | null;
  salt: string | null;
  google_id: string | null;
}

const USER_COLUMNS = "id, email, name, password_hash, salt, google_id";

export async function findUserByEmail(db: D1Database, email: string): Promise<UserRow | null> {
  await ensureSchema(db);
  return db
    .prepare(`SELECT ${USER_COLUMNS} FROM users WHERE email = ?`)
    .bind(email)
    .first<UserRow>();
}

export async function findUserByGoogleId(
  db: D1Database,
  googleId: string,
): Promise<UserRow | null> {
  await ensureSchema(db);
  return db
    .prepare(`SELECT ${USER_COLUMNS} FROM users WHERE google_id = ?`)
    .bind(googleId)
    .first<UserRow>();
}

export async function createUser(
  db: D1Database,
  name: string | null,
  email: string,
  password: string,
): Promise<AuthUser> {
  await ensureSchema(db);
  const { hash, salt } = await hashPassword(password);
  const user: AuthUser = { id: crypto.randomUUID(), email, name };
  await db
    .prepare(
      "INSERT INTO users (id, email, name, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(user.id, email, name, hash, salt, Date.now())
    .run();
  return user;
}

/**
 * Create a Google-only account (no password). On v18-schema databases
 * password_hash/salt are stored as NULL. On a v3-era database those
 * columns are still NOT NULL (SQLite cannot relax that in place), so
 * if the NULL insert is refused we store a PBKDF2 hash of a random
 * throwaway token instead — password login can never match it, and the
 * account behaves exactly like a NULL-password one.
 */
export async function createGoogleUser(
  db: D1Database,
  name: string | null,
  email: string,
  googleId: string,
): Promise<AuthUser> {
  await ensureSchema(db);
  const user: AuthUser = { id: crypto.randomUUID(), email, name };
  const now = Date.now();
  try {
    await db
      .prepare(
        "INSERT INTO users (id, email, name, password_hash, salt, google_id, created_at) VALUES (?, ?, ?, NULL, NULL, ?, ?)",
      )
      .bind(user.id, email, name, googleId, now)
      .run();
  } catch {
    const { hash, salt } = await hashPassword(randomToken(32));
    await db
      .prepare(
        "INSERT INTO users (id, email, name, password_hash, salt, google_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(user.id, email, name, hash, salt, googleId, now)
      .run();
  }
  return user;
}

/** Attach a Google identity to an existing (password) account. */
export async function linkGoogleId(
  db: D1Database,
  userId: string,
  googleId: string,
): Promise<void> {
  await ensureSchema(db);
  await db
    .prepare("UPDATE users SET google_id = ? WHERE id = ?")
    .bind(googleId, userId)
    .run();
}

/** Replace a user's password with a fresh PBKDF2 hash + salt. */
export async function setUserPassword(
  db: D1Database,
  userId: string,
  password: string,
): Promise<void> {
  await ensureSchema(db);
  const { hash, salt } = await hashPassword(password);
  await db
    .prepare("UPDATE users SET password_hash = ?, salt = ? WHERE id = ?")
    .bind(hash, salt, userId)
    .run();
}

/** Delete every session for a user (password reset = sign out everywhere). */
export async function deleteAllSessions(db: D1Database, userId: string): Promise<void> {
  await ensureSchema(db);
  await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId).run();
}

/* ── password reset tokens (v18) ──────────────────────────────────────── */

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Create a reset token for a user and return the RAW token (only its
 * SHA-256 hash is stored). Any earlier unused tokens for the user are
 * deleted, so only the newest reset link works.
 */
export async function createPasswordResetToken(
  db: D1Database,
  userId: string,
): Promise<string> {
  await ensureSchema(db);
  await db
    .prepare("DELETE FROM password_reset_tokens WHERE user_id = ? AND used_at IS NULL")
    .bind(userId)
    .run();
  const raw = randomToken(32);
  const tokenHash = await sha256Hex(raw);
  const now = Date.now();
  await db
    .prepare(
      "INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, used_at, created_at) VALUES (?, ?, ?, ?, NULL, ?)",
    )
    .bind(crypto.randomUUID(), userId, tokenHash, now + RESET_TOKEN_TTL_MS, now)
    .run();
  return raw;
}

export interface PasswordResetToken {
  id: string;
  userId: string;
}

/** Look up a raw reset token; returns null when unknown, used or expired. */
export async function findValidPasswordResetToken(
  db: D1Database,
  rawToken: string,
): Promise<PasswordResetToken | null> {
  if (!rawToken) return null;
  await ensureSchema(db);
  const tokenHash = await sha256Hex(rawToken);
  const row = await db
    .prepare(
      "SELECT id, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?",
    )
    .bind(tokenHash)
    .first<{ id: string; user_id: string; expires_at: number; used_at: number | null }>();
  if (!row || row.used_at !== null || row.expires_at <= Date.now()) return null;
  return { id: row.id, userId: row.user_id };
}

/** Mark a reset token used (single-use enforcement). */
export async function markPasswordResetTokenUsed(db: D1Database, id: string): Promise<void> {
  await ensureSchema(db);
  await db
    .prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?")
    .bind(Date.now(), id)
    .run();
}

/** Create a session row and return the RAW token (only its hash is stored). */
export async function createSession(db: D1Database, userId: string): Promise<string> {
  await ensureSchema(db);
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  await db
    .prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, now, now + SESSION_TTL_SECONDS * 1000)
    .run();
  return token;
}

/** Resolve the session cookie to a user. Expired sessions are deleted. */
export async function getCurrentUser(request: Request, env: WorkerEnv): Promise<AuthUser | null> {
  const db = env?.DB;
  if (!db) return null;
  const token = readSessionToken(request);
  if (!token) return null;
  await ensureSchema(db);
  const tokenHash = await sha256Hex(token);
  const row = await db
    .prepare(
      `SELECT u.id AS id, u.email AS email, u.name AS name, s.expires_at AS expires_at
         FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ?`,
    )
    .bind(tokenHash)
    .first<{ id: string; email: string; name: string | null; expires_at: number }>();
  if (!row) return null;
  if (row.expires_at <= Date.now()) {
    await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return { id: row.id, email: row.email, name: row.name };
}

/** Delete the session behind the request's cookie (logout). */
export async function destroySession(request: Request, env: WorkerEnv): Promise<void> {
  const db = env?.DB;
  if (!db) return;
  const token = readSessionToken(request);
  if (!token) return;
  await ensureSchema(db);
  const tokenHash = await sha256Hex(token);
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
}

/* ── saved addresses ──────────────────────────────────────────────────── */

export interface SavedAddress {
  address: string;
  createdAt: number;
  /** v20: true when the owner flipped Public Access ON for this address. */
  public: boolean;
}

/** Who (if anyone) has claimed this address. Null = unclaimed/public. */
export async function getAddressOwner(db: D1Database, address: string): Promise<string | null> {
  await ensureSchema(db);
  const row = await db
    .prepare("SELECT user_id FROM saved_addresses WHERE address = ?")
    .bind(address)
    .first<{ user_id: string }>();
  return row?.user_id ?? null;
}

export async function listSavedAddresses(db: D1Database, userId: string): Promise<SavedAddress[]> {
  await ensureSchema(db);
  const { results } = await db
    .prepare(
      `SELECT s.address AS address, s.created_at AS created_at,
              CASE WHEN p.address IS NULL THEN 0 ELSE 1 END AS is_public
         FROM saved_addresses s
         LEFT JOIN public_access p ON p.address = s.address
        WHERE s.user_id = ? ORDER BY s.created_at DESC`,
    )
    .bind(userId)
    .all<{ address: string; created_at: number; is_public: number }>();
  return (results ?? []).map((r) => ({
    address: r.address,
    createdAt: r.created_at,
    public: r.is_public === 1,
  }));
}

/**
 * Claim an address for a user.
 * Returns "saved" | "already-mine" | "claimed-by-other".
 */
export async function claimAddress(
  db: D1Database,
  userId: string,
  address: string,
): Promise<"saved" | "already-mine" | "claimed-by-other"> {
  const owner = await getAddressOwner(db, address);
  if (owner === userId) return "already-mine";
  if (owner) return "claimed-by-other";
  await db
    .prepare("INSERT INTO saved_addresses (user_id, address, created_at) VALUES (?, ?, ?)")
    .bind(userId, address, Date.now())
    .run();
  return "saved";
}

export async function unclaimAddress(
  db: D1Database,
  userId: string,
  address: string,
): Promise<void> {
  await ensureSchema(db);
  await db
    .prepare("DELETE FROM saved_addresses WHERE user_id = ? AND address = ?")
    .bind(userId, address)
    .run();
  // Unclaiming also clears any access grants for the address, so a
  // later re-claim (by anyone) starts from a clean, private state.
  await db.prepare("DELETE FROM public_access WHERE address = ?").bind(address).run();
  await db.prepare("DELETE FROM share_links WHERE address = ?").bind(address).run();
}

/* ── public-access toggle (v20) ───────────────────────────────────────
   The owner's real workflow: he hands a customer the ordinary inbox
   link (/i/<name>) for an activation, but the address sits claimed in
   his account, so the customer hits "This address is private". The
   toggle is the fix: ON → the ordinary link reads the inbox for
   anyone (read-only); OFF → owner-only again. One tap per address,
   right in the saved-addresses list. */

export async function isPublicAddress(db: D1Database, address: string): Promise<boolean> {
  await ensureSchema(db);
  const row = await db
    .prepare("SELECT address FROM public_access WHERE address = ?")
    .bind(address)
    .first<{ address: string }>();
  return row !== null;
}

export async function setPublicAccess(
  db: D1Database,
  userId: string,
  address: string,
  on: boolean,
): Promise<void> {
  await ensureSchema(db);
  if (on) {
    await db
      .prepare(
        "INSERT INTO public_access (address, user_id, created_at) VALUES (?, ?, ?) ON CONFLICT(address) DO NOTHING",
      )
      .bind(address, userId, Date.now())
      .run();
  } else {
    await db
      .prepare("DELETE FROM public_access WHERE address = ? AND user_id = ?")
      .bind(address, userId)
      .run();
  }
}

/* ── share-access links (v20) ─────────────────────────────────────────
   A claimed address is owner-only, which breaks the owner's real
   workflow: he hands an inbox link to a customer (e.g. for an eSIM
   activation) and the customer hits "This address is private". A
   share link fixes that without un-claiming: the address stays
   private for the whole world EXCEPT whoever holds the link, and
   link holders can read but never delete. One link per address. */

export interface ShareLink {
  token: string;
  address: string;
  createdAt: number;
}

export async function getShareLink(
  db: D1Database,
  userId: string,
  address: string,
): Promise<ShareLink | null> {
  await ensureSchema(db);
  const row = await db
    .prepare("SELECT token, address, created_at FROM share_links WHERE user_id = ? AND address = ?")
    .bind(userId, address)
    .first<{ token: string; address: string; created_at: number }>();
  return row ? { token: row.token, address: row.address, createdAt: row.created_at } : null;
}

/** Return the address's existing share link, or mint a new one. */
export async function createShareLink(
  db: D1Database,
  userId: string,
  address: string,
): Promise<ShareLink> {
  const existing = await getShareLink(db, userId, address);
  if (existing) return existing;
  const link: ShareLink = { token: randomToken(24), address, createdAt: Date.now() };
  await db
    .prepare("INSERT INTO share_links (token, address, user_id, created_at) VALUES (?, ?, ?, ?)")
    .bind(link.token, link.address, userId, link.createdAt)
    .run();
  return link;
}

export async function revokeShareLink(
  db: D1Database,
  userId: string,
  address: string,
): Promise<void> {
  await ensureSchema(db);
  await db
    .prepare("DELETE FROM share_links WHERE user_id = ? AND address = ?")
    .bind(userId, address)
    .run();
}

/** True when `token` is the live share token for `address`. */
export async function hasShareAccess(
  db: D1Database,
  address: string,
  token: string,
): Promise<boolean> {
  if (!token) return false;
  await ensureSchema(db);
  const row = await db
    .prepare("SELECT token FROM share_links WHERE address = ?")
    .bind(address)
    .first<{ token: string }>();
  return row !== null && row.token === token;
}

/**
 * THE security rule for mail access: an address claimed in
 * saved_addresses may only be read/deleted by its owning logged-in
 * user. Unclaimed addresses keep the public v1 behaviour.
 * Returns true when access is allowed. When the DB binding is missing
 * (local dev without D1) nothing can be claimed, so access is allowed.
 */
export async function canAccessAddress(
  request: Request,
  env: WorkerEnv,
  address: string,
  shareKey?: string | null,
): Promise<boolean> {
  const db = env?.DB;
  if (!db) return true;
  try {
    const owner = await getAddressOwner(db, address);
    if (!owner) return true;
    const user = await getCurrentUser(request, env);
    if (user !== null && user.id === owner) return true;
    // v20: the owner's Public Access toggle makes the ordinary link
    // readable by anyone (the DELETE/write path uses canModifyAddress
    // instead, so public never means deletable).
    if (await isPublicAddress(db, address)) return true;
    // v20: a valid share-access link grants READ access to this one
    // inbox. Callers that mutate (message delete) must NOT pass a key.
    if (shareKey && (await hasShareAccess(db, address, shareKey))) return true;
    return false;
  } catch {
    // If ownership cannot be checked (e.g. DB briefly unavailable),
    // fail closed for safety rather than leaking a claimed inbox.
    return false;
  }
}

/**
 * THE write rule: only the owner (or anyone, while the address is
 * unclaimed) may change an inbox — delete messages, etc. Public
 * Access ON and share links are strictly read-only.
 */
export async function canModifyAddress(
  request: Request,
  env: WorkerEnv,
  address: string,
): Promise<boolean> {
  const db = env?.DB;
  if (!db) return true;
  try {
    const owner = await getAddressOwner(db, address);
    if (!owner) return true;
    const user = await getCurrentUser(request, env);
    return user !== null && user.id === owner;
  } catch {
    return false;
  }
}

/* ── request body helper ──────────────────────────────────────────────── */

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const parsed: unknown = await request.json();
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch { /* fall through */ }
  return {};
}

export function stringField(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === "string" ? value : "";
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  return email.length <= 254 && EMAIL_PATTERN.test(email) ? email : null;
}
