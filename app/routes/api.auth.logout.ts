import type { Route } from "./+types/api.auth.logout";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { clearCookieHeader, destroySession } from "~/lib/auth";

/**
 * POST /api/auth/logout
 * Deletes the session row in D1 AND clears the cookie — the token is
 * dead server-side too, not just forgotten by the browser.
 */

const noStore = { "Cache-Control": "no-store" };

export async function loader() {
  return Response.json({ error: "method not allowed" }, { status: 405, headers: { ...noStore } });
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  try {
    await destroySession(request, env);
  } catch { /* still clear the cookie below */ }
  return Response.json(
    { ok: true },
    { headers: { ...noStore, "Set-Cookie": clearCookieHeader() } },
  );
}
