import type { Route } from "./+types/api.auth.signup";
import { workerEnvContext } from "~/lib/cloudflare-env";
import {
  createSession,
  createUser,
  findUserByEmail,
  normalizeEmail,
  readJsonBody,
  sessionCookieHeader,
  stringField,
} from "~/lib/auth";

/**
 * POST /api/auth/signup { name?, email, password }
 * Creates the account (PBKDF2-hashed password — see app/lib/auth.ts),
 * starts a session and sets the httpOnly `esd_session` cookie.
 */

const noStore = { "Cache-Control": "no-store" };

function jsonError(error: string, status: number) {
  return Response.json({ error }, { status, headers: { ...noStore } });
}

export async function loader() {
  return jsonError("method not allowed", 405);
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  if (!env?.DB) return jsonError("Accounts are not available right now.", 503);

  const body = await readJsonBody(request);
  const nameRaw = stringField(body, "name").trim();
  const email = normalizeEmail(stringField(body, "email"));
  const password = stringField(body, "password");

  if (!email) return jsonError("Please enter a valid email address.", 400);
  if (password.length < 8) {
    return jsonError("Password must be at least 8 characters.", 400);
  }
  if (nameRaw.length > 80) return jsonError("Name is too long.", 400);

  try {
    const existing = await findUserByEmail(env.DB, email);
    if (existing) {
      return jsonError("An account with this email already exists. Try logging in instead.", 409);
    }
    const user = await createUser(env.DB, nameRaw || null, email, password);
    const token = await createSession(env.DB, user.id);
    return Response.json(
      { user },
      { headers: { ...noStore, "Set-Cookie": sessionCookieHeader(token) } },
    );
  } catch {
    return jsonError("Something went wrong while creating your account. Please try again.", 500);
  }
}
