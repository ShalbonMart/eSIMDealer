import type { Route } from "./+types/api.auth.me";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { getCurrentUser } from "~/lib/auth";

/**
 * GET /api/auth/me → { user: { id, email, name } | null }
 * Never errors for anonymous visitors — the header/dashboard use this
 * to decide what to render.
 */

const noStore = { "Cache-Control": "no-store" };

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  try {
    const user = await getCurrentUser(request, env);
    return Response.json({ user }, { headers: { ...noStore } });
  } catch {
    return Response.json({ user: null }, { headers: { ...noStore } });
  }
}

export async function action() {
  return Response.json({ error: "method not allowed" }, { status: 405, headers: { ...noStore } });
}
