import type { Route } from "./+types/api.addresses";
import { workerEnvContext, type WorkerEnv } from "~/lib/cloudflare-env";
import {
  claimAddress,
  getAddressOwner,
  getCurrentUser,
  listSavedAddresses,
  readJsonBody,
  setPublicAccess,
  stringField,
  unclaimAddress,
  type AuthUser,
} from "~/lib/auth";
import { normalizeAddress } from "~/lib/mail-store";

/**
 * Saved (claimed) addresses for the logged-in user.
 *
 * GET    /api/addresses            → { addresses: [{ address, createdAt }] }
 * POST   /api/addresses {address}  → claim/save an @esimdealer.net address
 * DELETE /api/addresses {address}  → unsave one of MY addresses
 *
 * Claiming is exclusive: saved_addresses.address is UNIQUE, so an
 * address can belong to one account only — and once claimed, the
 * inbox/attachment APIs serve it to that owner only (see
 * canAccessAddress in app/lib/auth.ts).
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

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  if (!env?.DB) return jsonError("Accounts are not available right now.", 503);
  const user = await requireUser(request, env);
  if (!user) return jsonError("Please log in to see your saved addresses.", 401);
  const addresses = await listSavedAddresses(env.DB, user.id);
  return Response.json({ addresses }, { headers: { ...noStore } });
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  if (!env?.DB) return jsonError("Accounts are not available right now.", 503);
  const user: AuthUser | null = await requireUser(request, env);
  if (!user) return jsonError("Please log in first.", 401);

  if (request.method !== "POST" && request.method !== "DELETE") {
    return jsonError("method not allowed", 405);
  }

  const body = await readJsonBody(request);
  let addressRaw = stringField(body, "address");
  if (!addressRaw) {
    addressRaw = new URL(request.url).searchParams.get("address") ?? "";
  }
  const address = normalizeAddress(addressRaw);
  if (!address) {
    return jsonError("That is not a valid @esimdealer.net address.", 400);
  }

  try {
    if (request.method === "POST") {
      // v20: { address, public: true|false } flips the Public Access
      // toggle for one of my addresses instead of claiming.
      if (typeof body["public"] === "boolean") {
        const owner = await getAddressOwner(env.DB, address);
        if (owner && owner !== user.id) {
          return jsonError("This address is saved to another account.", 403);
        }
        if (!owner) await claimAddress(env.DB, user.id, address);
        await setPublicAccess(env.DB, user.id, address, body["public"]);
        const addresses = await listSavedAddresses(env.DB, user.id);
        return Response.json(
          { ok: true, public: body["public"], addresses },
          { headers: { ...noStore } },
        );
      }
      const result = await claimAddress(env.DB, user.id, address);
      if (result === "claimed-by-other") {
        return jsonError(
          "This address is already saved to another account, so it is private to its owner.",
          409,
        );
      }
      const addresses = await listSavedAddresses(env.DB, user.id);
      return Response.json(
        { ok: true, saved: result === "saved", addresses },
        { headers: { ...noStore } },
      );
    }
    // DELETE — unsave (only ever removes MY claim).
    await unclaimAddress(env.DB, user.id, address);
    const addresses = await listSavedAddresses(env.DB, user.id);
    return Response.json({ ok: true, addresses }, { headers: { ...noStore } });
  } catch {
    return jsonError("Something went wrong. Please try again.", 500);
  }
}
