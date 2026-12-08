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
  `CREATE TABLE IF NOT EXISTS users (
     id TEXT PRIMARY KEY,
     email TEXT UNIQUE NOT NULL,
     name TEXT,
     password_hash TEXT NOT NULL,
     salt TEXT NOT NULL,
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
];

const schemaReady = new WeakSet<object>();

/** Create the auth tables if they do not exist yet (idempotent, cheap after first run). */
export async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaReady.has(db)) return;
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));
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
  password_hash: string;
  salt: string;
}

export async function findUserByEmail(db: D1Database, email: string): Promise<UserRow | null> {
  await ensureSchema(db);
  return db
    .prepare("SELECT id, email, name, password_hash, salt FROM users WHERE email = ?")
    .bind(email)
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
    .prepare("SELECT address, created_at FROM saved_addresses WHERE user_id = ? ORDER BY created_at DESC")
    .bind(userId)
    .all<{ address: string; created_at: number }>();
  return (results ?? []).map((r) => ({ address: r.address, createdAt: r.created_at }));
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
): Promise<boolean> {
  const db = env?.DB;
  if (!db) return true;
  try {
    const owner = await getAddressOwner(db, address);
    if (!owner) return true;
    const user = await getCurrentUser(request, env);
    return user !== null && user.id === owner;
  } catch {
    // If ownership cannot be checked (e.g. DB briefly unavailable),
    // fail closed for safety rather than leaking a claimed inbox.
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
