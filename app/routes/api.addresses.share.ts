import type { Route } from "./+types/api.addresses.share";
import { workerEnvContext, type WorkerEnv } from "~/lib/cloudflare-env";
import {
  claimAddress,
  createShareLink,
  getAddressOwner,
  getCurrentUser,
  getShareLink,
  readJsonBody,
  revokeShareLink,
  stringField,
  type AuthUser,
} from "~/lib/auth";
import { normalizeAddress } from "~/lib/mail-store";

/**
 * Share-access links for claimed addresses (v20).
 *
 * GET    /api/addresses/share?address=…  → { shared, url? } for MY address
 * POST   /api/addresses/share {address}  → mint (or return) the access
 *        link: { ok, url }. If the address is not claimed yet it is
 *        claimed to the caller first — an access link only makes sense
 *        on a private address.
 * DELETE /api/addresses/share {address}  → revoke the link.
 *
 * The link looks like https://esimdealer.net/i/<name>?k=<token>. Anyone
 * opening it can READ that inbox (list, messages, attachments) without
 * logging in; deleting still needs the owner session. The address
 * itself stays claimed/private for everyone without the link.
 */

const noStore = { "Cache-Control": "no-store" };

function jsonError(error: string, status: number) {
  return Response.json({ error }, { status, headers: { ...noStore } });
}

async function requireUser(request: Request, env: WorkerEnv): Promise<AuthUser | null> {
  try {
    return await getCurrentUser(request, env);
  } catch {
    return null;
  }
}

function shareUrl(request: Request, address: string, token: string): string {
  const local = address.split("@")[0];
  return `${new URL(request.url).origin}/i/${local}?k=${token}`;
}

async function resolveAddress(request: Request): Promise<string | null> {
  const fromQuery = new URL(request.url).searchParams.get("address");
  if (fromQuery) return normalizeAddress(fromQuery);
  if (request.method === "POST" || request.method === "DELETE") {
    const body = await readJsonBody(request);
    return normalizeAddress(stringField(body, "address"));
  }
  return null;
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  if (!env?.DB) return jsonError("Accounts are not available right now.", 503);
  const user = await requireUser(request, env);
  if (!user) return jsonError("Please log in first.", 401);
  const address = await resolveAddress(request);
  if (!address) return jsonError("That is not a valid @esimdealer.net address.", 400);

  const link = await getShareLink(env.DB, user.id, address);
  if (!link) return Response.json({ shared: false }, { headers: { ...noStore } });
  return Response.json(
    { shared: true, url: shareUrl(request, address, link.token) },
    { headers: { ...noStore } },
  );
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  if (!env?.DB) return jsonError("Accounts are not available right now.", 503);
  const user = await requireUser(request, env);
  if (!user) return jsonError("Please log in first.", 401);
  if (request.method !== "POST" && request.method !== "DELETE") {
    return jsonError("method not allowed", 405);
  }
  const address = await resolveAddress(request);
  if (!address) return jsonError("That is not a valid @esimdealer.net address.", 400);

  try {
    if (request.method === "DELETE") {
      await revokeShareLink(env.DB, user.id, address);
      return Response.json({ ok: true, shared: false }, { headers: { ...noStore } });
    }
    // POST — the address must be mine before I can share access to it.
    const owner = await getAddressOwner(env.DB, address);
    if (owner && owner !== user.id) {
      return jsonError("This address is saved to another account.", 403);
    }
    if (!owner) await claimAddress(env.DB, user.id, address);
    const link = await createShareLink(env.DB, user.id, address);
    return Response.json(
      { ok: true, shared: true, url: shareUrl(request, address, link.token) },
      { headers: { ...noStore } },
    );
  } catch {
    return jsonError("Something went wrong. Please try again.", 500);
  }
}
