/**
 * ── Google sign-in (v18) ───────────────────────────────────────────────
 * OAuth 2.0 / OIDC authorization-code flow against Google, using only
 * env vars (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) — no SDK.
 *
 *   GET /api/auth/google           → state cookie + 302 to Google
 *   GET /api/auth/google/callback  → verify state, exchange code,
 *                                    find/link/create the user, sign in
 *
 * The redirect URI is FIXED to the production origin — it must match
 * the URI registered in the Google Cloud Console exactly.
 */

export const GOOGLE_REDIRECT_URI = "https://esimdealer.net/api/auth/google/callback";
export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

export const GOOGLE_STATE_COOKIE = "esd_google_state";
const STATE_TTL_SECONDS = 600; // 10 minutes to finish the Google round-trip

interface GoogleState {
  s: string;
  n: string;
}

/** Only same-site absolute paths are valid return targets. */
export function safeNextPath(raw: string | null | undefined): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
}

export function googleStateCookieHeader(state: string, next: string): string {
  const value = encodeURIComponent(JSON.stringify({ s: state, n: next } satisfies GoogleState));
  return (
    `${GOOGLE_STATE_COOKIE}=${value}; Path=/; HttpOnly; Secure; ` +
    `SameSite=Lax; Max-Age=${STATE_TTL_SECONDS}`
  );
}

export function clearGoogleStateCookieHeader(): string {
  return `${GOOGLE_STATE_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

/** Read + parse the state cookie; null when absent or malformed. */
export function readGoogleState(request: Request): GoogleState | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() !== GOOGLE_STATE_COOKIE) continue;
    try {
      const parsed: unknown = JSON.parse(decodeURIComponent(part.slice(eq + 1).trim()));
      if (
        parsed &&
        typeof parsed === "object" &&
        typeof (parsed as GoogleState).s === "string" &&
        typeof (parsed as GoogleState).n === "string"
      ) {
        return parsed as GoogleState;
      }
    } catch {
      /* malformed cookie — treat as missing */
    }
    return null;
  }
  return null;
}
