import { generateUSAName, isValidCustomName } from "~/lib/tempmail";

/**
 * ── Current-address persistence (v3 bug fix) ───────────────────────────
 * Bug: the dashboard generated a fresh random address on EVERY page
 * load ("proti refresh ei email change hosse").
 *
 * Fix: the current address local part lives in a cookie
 * (`esd_current_address`). The home/inbox route loaders read it on the
 * SERVER and pass it to the component as the initial address, so:
 *   - SSR renders the restored address directly — no post-paint swap,
 *   - hydration uses the exact same value (no SSR/client mismatch),
 *   - a refresh simply re-reads the cookie → same address forever.
 * When no valid cookie exists (first visit), the loader generates one
 * address server-side and Set-Cookies it, so even the very first
 * address is stable from then on.
 *
 * The client mirrors the value to localStorage
 * (`esimdealer:current-address`) and rewrites the cookie whenever the
 * user changes address (Change Email / Delete Email / private link),
 * so both stores stay in sync. Logged-in users additionally have their
 * addresses claimed to their account (see app/lib/auth.ts), which is
 * the cross-device source of truth.
 */

export const CURRENT_ADDRESS_COOKIE = "esd_current_address";
export const CURRENT_ADDRESS_STORAGE_KEY = "esimdealer:current-address";
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

export function currentAddressCookieHeader(localPart: string): string {
  return (
    `${CURRENT_ADDRESS_COOKIE}=${encodeURIComponent(localPart)}; Path=/; ` +
    `Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`
  );
}

/** Read + validate the persisted local part from a Cookie header. */
export function localPartFromCookieHeader(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === CURRENT_ADDRESS_COOKIE) {
      try {
        const value = decodeURIComponent(part.slice(eq + 1).trim()).toLowerCase();
        return isValidCustomName(value) ? value : null;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export interface ResolvedAddress {
  localPart: string;
  /** Set-Cookie value to send back when a fresh address was generated. */
  setCookie: string | null;
}

/**
 * Loader helper: restore the persisted address, or generate + persist
 * a new one on first visit.
 */
export function resolveInitialLocalPart(request: Request): ResolvedAddress {
  const existing = localPartFromCookieHeader(request.headers.get("cookie"));
  if (existing) return { localPart: existing, setCookie: null };
  const generated = generateUSAName();
  return { localPart: generated, setCookie: currentAddressCookieHeader(generated) };
}

/** Client-side: persist the current address (cookie + localStorage mirror). */
export function persistCurrentLocalPart(localPart: string): void {
  try {
    localStorage.setItem(CURRENT_ADDRESS_STORAGE_KEY, localPart);
  } catch { /* ignore */ }
  try {
    document.cookie =
      `${CURRENT_ADDRESS_COOKIE}=${encodeURIComponent(localPart)}; Path=/; ` +
      `Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch { /* ignore */ }
}

/** Client-side fallback read (localStorage mirror), validated. */
export function localPartFromStorage(): string | null {
  try {
    const value = (localStorage.getItem(CURRENT_ADDRESS_STORAGE_KEY) ?? "").toLowerCase();
    return isValidCustomName(value) ? value : null;
  } catch {
    return null;
  }
}
