/**
 * ── Temporary Mail domains — SINGLE SOURCE OF TRUTH ─────────────────────
 *
 * eSIMDealer.net is a STANDALONE tempmail-only site with exactly ONE base
 * domain: esimdealer.net. No carrier subdomains initially.
 *
 * TEMPMAIL_DOMAINS is DERIVED from BASE_DOMAINS + SUBDOMAINS and is the
 * flat list the whole system validates against: the browser UI (address
 * generation, private links, recents) and the server (inbox API address
 * validation, mail-store, Email Worker) all import it from here, so the
 * system stays in sync from this one edit.
 *
 * HOW TO ADD A DOMAIN OR SUBDOMAIN LATER:
 *   1. Add the domain to Cloudflare and point its DNS at Cloudflare.
 *   2. Cloudflare Dashboard → domain → Email → Email Routing → Enable
 *      (creates the MX records). For a SUBDOMAIN, enable Email Routing
 *      for the subdomain instead.
 *   3. Email Routing → Routing rules → Catch-all → "Send to a Worker" →
 *      select this Worker (esimdealer-net).
 *   4. Add the base domain to BASE_DOMAINS below, and/or the label to
 *      SUBDOMAINS[base].
 *   5. Push / redeploy — no other code changes are needed.
 */

/** Base domains tempmail can receive on (no subdomain prefix). */
export const BASE_DOMAINS: readonly string[] = ["esimdealer.net"];

/**
 * Selectable subdomain labels per base domain. Empty = no subdomains —
 * the plain base domain only.
 */
export const SUBDOMAINS: Readonly<Record<string, readonly string[]>> = {
  "esimdealer.net": [],
};

/**
 * Every full mail domain the system accepts: each base domain plus every
 * "<subdomain>.<base>" combination. Derived — do not edit by hand.
 */
export const TEMPMAIL_DOMAINS: readonly string[] = [
  ...BASE_DOMAINS,
  ...BASE_DOMAINS.flatMap((base) =>
    (SUBDOMAINS[base] ?? []).map((sub) => `${sub}.${base}`),
  ),
];

/** The default/primary tempmail domain (first entry of TEMPMAIL_DOMAINS). */
export const PRIMARY_TEMPMAIL_DOMAIN: string =
  TEMPMAIL_DOMAINS[0] ?? "esimdealer.net";

/** True when `domain` (any case) is one of the configured tempmail domains. */
export function isTempmailDomain(domain: string): boolean {
  return TEMPMAIL_DOMAINS.includes(domain.trim().toLowerCase());
}

/** Subdomain labels available under a base domain ([] when none). */
export function subdomainsFor(base: string): readonly string[] {
  return SUBDOMAINS[base.trim().toLowerCase()] ?? [];
}

/** The parts of a full mail domain: its base domain + subdomain label. */
export interface MailDomainParts {
  base: string;
  /** Subdomain label, or null for the plain base domain. */
  subdomain: string | null;
}

/**
 * Split a full mail domain into { base, subdomain }. A plain base domain
 * gives subdomain: null. Returns null when the domain is not configured.
 */
export function splitMailDomain(domain: string): MailDomainParts | null {
  const d = domain.trim().toLowerCase();
  if ((BASE_DOMAINS as readonly string[]).includes(d)) {
    return { base: d, subdomain: null };
  }
  for (const base of BASE_DOMAINS) {
    if (d.endsWith(`.${base}`)) {
      const sub = d.slice(0, d.length - base.length - 1);
      if (subdomainsFor(base).includes(sub)) {
        return { base, subdomain: sub };
      }
    }
  }
  return null;
}

/** Compose a full mail domain from a base + optional subdomain label. */
export function composeMailDomain(
  base: string,
  subdomain?: string | null,
): string {
  const b = base.trim().toLowerCase();
  const s = subdomain?.trim().toLowerCase();
  return s ? `${s}.${b}` : b;
}

/** Escape a string for safe use inside a RegExp. */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
