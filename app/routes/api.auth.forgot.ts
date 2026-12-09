import type { Route } from "./+types/api.auth.forgot";
import { workerEnvContext } from "~/lib/cloudflare-env";
import {
  createPasswordResetToken,
  findUserByEmail,
  normalizeEmail,
  readJsonBody,
  stringField,
} from "~/lib/auth";
import { sendPasswordResetEmail } from "~/lib/mailer";

/**
 * POST /api/auth/forgot { email }
 * Starts the password-reset flow. The response is ALWAYS the same
 * generic success — it never reveals whether the email belongs to an
 * account. When the account exists, a single-use token (1-hour expiry,
 * only its SHA-256 hash stored) is created and the reset link is sent
 * via the EMAIL (send_email) binding; a missing binding or a failed
 * send changes nothing the user sees.
 */

const noStore = { "Cache-Control": "no-store" };

function genericSuccess() {
  return Response.json({ ok: true }, { headers: { ...noStore } });
}

export async function loader() {
  return Response.json(
    { error: "method not allowed" },
    { status: 405, headers: { ...noStore } },
  );
}

export async function action({ request, context }: Route.ActionArgs) {
  try {
    const env = context.get(workerEnvContext);
    if (!env?.DB) return genericSuccess();

    const body = await readJsonBody(request);
    const email = normalizeEmail(stringField(body, "email"));
    if (!email) return genericSuccess();

    const user = await findUserByEmail(env.DB, email);
    if (user) {
      const rawToken = await createPasswordResetToken(env.DB, user.id);
      const resetUrl = `https://esimdealer.net/reset-password?token=${rawToken}`;
      // Best-effort: absent EMAIL binding / send failure still succeeds.
      await sendPasswordResetEmail(env, user.email, resetUrl);
    }
  } catch {
    /* never leak internals — the generic answer is the safe one */
  }
  return genericSuccess();
}
