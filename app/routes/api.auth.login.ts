import type { Route } from "./+types/api.auth.login";
import { workerEnvContext } from "~/lib/cloudflare-env";
import {
  createSession,
  findUserByEmail,
  normalizeEmail,
  readJsonBody,
  sessionCookieHeader,
  stringField,
  verifyPassword,
} from "~/lib/auth";

/**
 * POST /api/auth/login { email, password }
 * Verifies the PBKDF2 hash and starts a fresh 30-day session.
 * The error is deliberately generic (no "email not found" leak).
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
  const email = normalizeEmail(stringField(body, "email"));
  const password = stringField(body, "password");
  if (!email || !password) return jsonError("Invalid email or password.", 401);

  try {
    const row = await findUserByEmail(env.DB, email);
    // Google-only accounts have no password (null hash/salt) — they get
    // the same generic error as a wrong password, never a crash.
    if (
      !row ||
      !row.password_hash ||
      !row.salt ||
      !(await verifyPassword(password, row.password_hash, row.salt))
    ) {
      return jsonError("Invalid email or password.", 401);
    }
    const user = { id: row.id, email: row.email, name: row.name };
    const token = await createSession(env.DB, user.id);
    return Response.json(
      { user },
      { headers: { ...noStore, "Set-Cookie": sessionCookieHeader(token) } },
    );
  } catch {
    return jsonError("Something went wrong while logging you in. Please try again.", 500);
  }
}
