import { redirect } from "react-router";
import type { Route } from "./+types/api.auth.google";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { randomToken } from "~/lib/auth";
import {
  GOOGLE_AUTH_URL,
  GOOGLE_REDIRECT_URI,
  googleStateCookieHeader,
  safeNextPath,
} from "~/lib/google";

/**
 * GET /api/auth/google
 * Starts Google sign-in: sets a short-lived httpOnly state cookie
 * (random state + the optional ?next= return path) and 302s to
 * Google's authorization endpoint. When Google is not configured the
 * user lands back on /login with a friendly error instead.
 */

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  const clientId = env?.GOOGLE_CLIENT_ID;
  if (!clientId) return redirect("/login?error=google-not-configured");

  const next = safeNextPath(new URL(request.url).searchParams.get("next"));
  const state = randomToken(32);

  const authUrl = new URL(GOOGLE_AUTH_URL);
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", GOOGLE_REDIRECT_URI);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("access_type", "online");
  authUrl.searchParams.set("prompt", "select_account");
  authUrl.searchParams.set("state", state);

  return redirect(authUrl.toString(), {
    headers: { "Set-Cookie": googleStateCookieHeader(state, next) },
  });
}

export async function action() {
  return new Response("method not allowed", { status: 405 });
}
