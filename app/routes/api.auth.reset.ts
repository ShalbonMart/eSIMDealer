import type { Route } from "./+types/api.auth.reset";
import { workerEnvContext } from "~/lib/cloudflare-env";
import {
  deleteAllSessions,
  findValidPasswordResetToken,
  markPasswordResetTokenUsed,
  readJsonBody,
  setUserPassword,
  stringField,
} from "~/lib/auth";

/**
 * POST /api/auth/reset { token, password }
 * Completes the password-reset flow: validates the token (hash match,
 * unused, unexpired), stores a fresh PBKDF2 hash + salt, burns the
 * token (single-use) and deletes ALL of the user's sessions so every
 * device must sign in again with the new password.
 */

const noStore = { "Cache-Control": "no-store" };

function jsonError(error: string, status: number) {
  return Response.json({ error }, { status, headers: { ...noStore } });
}

const INVALID_TOKEN_MESSAGE =
  "This reset link is invalid or has expired. Please request a new one.";

export async function loader() {
  return jsonError("method not allowed", 405);
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  if (!env?.DB) return jsonError("Accounts are not available right now.", 503);

  const body = await readJsonBody(request);
  const token = stringField(body, "token").trim();
  const password = stringField(body, "password");

  if (password.length < 8) {
    return jsonError("Password must be at least 8 characters.", 400);
  }

  try {
    const found = await findValidPasswordResetToken(env.DB, token);
    if (!found) return jsonError(INVALID_TOKEN_MESSAGE, 400);

    await setUserPassword(env.DB, found.userId, password);
    await markPasswordResetTokenUsed(env.DB, found.id);
    await deleteAllSessions(env.DB, found.userId);
    return Response.json({ ok: true }, { headers: { ...noStore } });
  } catch {
    return jsonError("Something went wrong while resetting your password. Please try again.", 500);
  }
}
