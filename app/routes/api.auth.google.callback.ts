import { redirect } from "react-router";
import type { Route } from "./+types/api.auth.google.callback";
import { workerEnvContext } from "~/lib/cloudflare-env";
import {
  createGoogleUser,
  createSession,
  findUserByEmail,
  findUserByGoogleId,
  linkGoogleId,
  normalizeEmail,
  sessionCookieHeader,
  type AuthUser,
} from "~/lib/auth";
import {
  GOOGLE_REDIRECT_URI,
  GOOGLE_TOKEN_URL,
  GOOGLE_USERINFO_URL,
  clearGoogleStateCookieHeader,
  readGoogleState,
  safeNextPath,
} from "~/lib/google";

/**
 * GET /api/auth/google/callback
 * Finishes Google sign-in: verifies the state cookie, exchanges the
 * authorization code, reads the OIDC userinfo, then signs the user in:
 *   1. known google_id            → that account
 *   2. verified email of a user   → google_id is linked to it
 *   3. otherwise                  → a new Google-only account
 * Any failure lands on /login?error=google-failed — no details leak.
 */

function fail() {
  return redirect("/login?error=google-failed", {
    headers: { "Set-Cookie": clearGoogleStateCookieHeader() },
  });
}

interface GoogleUserInfo {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  const clientId = env?.GOOGLE_CLIENT_ID;
  const clientSecret = env?.GOOGLE_CLIENT_SECRET;
  const db = env?.DB;
  if (!clientId || !clientSecret || !db) return fail();

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (url.searchParams.get("error") || !code || !state) return fail();

  const cookieState = readGoogleState(request);
  if (!cookieState || cookieState.s !== state) return fail();

  try {
    // ── exchange the code for tokens ──────────────────────────────
    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return fail();
    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) return fail();

    // ── who is this Google user? ──────────────────────────────────
    const infoRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!infoRes.ok) return fail();
    const info = (await infoRes.json()) as GoogleUserInfo;
    const email = info.email ? normalizeEmail(info.email) : null;
    // Only a Google-verified email may link to / create an account —
    // an unverified one could belong to somebody else.
    if (!info.sub || !email || info.email_verified === false) return fail();

    // ── find, link or create the local account ────────────────────
    let user: AuthUser | null = null;
    const byGoogle = await findUserByGoogleId(db, info.sub);
    if (byGoogle) {
      user = { id: byGoogle.id, email: byGoogle.email, name: byGoogle.name };
    } else {
      const byEmail = await findUserByEmail(db, email);
      if (byEmail) {
        await linkGoogleId(db, byEmail.id, info.sub);
        user = { id: byEmail.id, email: byEmail.email, name: byEmail.name };
      } else {
        const name = typeof info.name === "string" && info.name.trim() ? info.name.trim().slice(0, 80) : null;
        user = await createGoogleUser(db, name, email, info.sub);
      }
    }

    // ── sign in ───────────────────────────────────────────────────
    const token = await createSession(db, user.id);
    const headers = new Headers();
    headers.append("Set-Cookie", sessionCookieHeader(token));
    headers.append("Set-Cookie", clearGoogleStateCookieHeader());
    return redirect(safeNextPath(cookieState.n), { headers });
  } catch {
    return fail();
  }
}

export async function action() {
  return new Response("method not allowed", { status: 405 });
}
