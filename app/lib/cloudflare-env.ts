import { createContext } from "react-router";

/**
 * Minimal structural types for the Cloudflare bindings this app uses.
 * We deliberately do NOT depend on @cloudflare/workers-types, so the
 * project typechecks with no real KV namespace created yet.
 */

/** The subset of the Workers KV API this app uses. */
export interface MailKVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

/** The subset of the D1 API this app uses (auth + saved addresses). */
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

/** Cloudflare Worker environment bindings (see wrangler.jsonc). */
export interface WorkerEnv {
  /** KV namespace holding tempmail inboxes — key `inbox:<address>`. */
  MAIL_KV?: MailKVNamespace;
  /** D1 database for user accounts, sessions and saved addresses. */
  DB?: D1Database;
}

/**
 * React Router load context carrying the Worker env.
 * workers/app.ts sets this on every request; loaders read it with
 * `context.get(workerEnvContext)`. Defaults to `{}` so loaders running
 * outside the Worker (plain `react-router dev`) degrade gracefully.
 */
export const workerEnvContext = createContext<WorkerEnv>({});
