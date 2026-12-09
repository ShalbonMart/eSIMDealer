import type { SendEmailMessage, WorkerEnv } from "~/lib/cloudflare-env";

/**
 * ── Outbound email (v18) ───────────────────────────────────────────────
 * Password-reset mail via the Cloudflare Email Sending binding
 * (`send_email` → env.EMAIL, see wrangler.jsonc). Sending is strictly
 * best-effort: when the binding is absent or the send fails, callers
 * still answer the user the same way (the forgot-password endpoint
 * must never reveal whether an account exists, and never 500).
 */

export const RESET_FROM = { email: "noreply@esimdealer.net", name: "eSIMDealer" };
export const RESET_SUBJECT = "Reset your eSIMDealer password";

/** Build the reset message (pure — unit-testable without a binding). */
export function buildPasswordResetEmail(to: string, resetUrl: string): SendEmailMessage {
  const text = [
    "Hi,",
    "",
    "We received a request to reset the password for your eSIMDealer.net account.",
    "Open the link below to choose a new password:",
    "",
    resetUrl,
    "",
    "This link expires in 1 hour and can only be used once.",
    "If you did not request a password reset, you can safely ignore this email — your password will not change.",
    "",
    "— eSIMDealer.net",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#eef5ff;font-family:Arial,Helvetica,sans-serif;color:#0a2a52;">
    <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
      <div style="background:#ffffff;border-radius:20px;padding:32px 28px;box-shadow:0 10px 30px rgba(11,106,224,0.08);">
        <div style="font-size:22px;font-weight:800;color:#0a2a52;">eSIMDealer<span style="color:#22c55e;">.net</span></div>
        <h1 style="font-size:20px;margin:20px 0 8px;color:#0a2a52;">Reset your password</h1>
        <p style="font-size:15px;line-height:1.6;margin:0 0 20px;color:#33567d;">
          We received a request to reset the password for your eSIMDealer.net account.
          Tap the button below to choose a new password.
        </p>
        <a href="${resetUrl}" style="display:inline-block;background:#0b6ae0;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 26px;border-radius:12px;">Reset my password</a>
        <p style="font-size:13px;line-height:1.6;margin:22px 0 0;color:#5b7292;">
          This link expires in <strong>1 hour</strong> and can only be used once.<br />
          If the button does not work, copy and paste this link into your browser:<br />
          <a href="${resetUrl}" style="color:#0b6ae0;word-break:break-all;">${resetUrl}</a>
        </p>
        <p style="font-size:13px;line-height:1.6;margin:16px 0 0;color:#5b7292;">
          If you did not request a password reset, you can safely ignore this email — your password will not change.
        </p>
      </div>
      <p style="text-align:center;font-size:12px;color:#7d93af;margin:18px 0 0;">eSIMDealer.net — Free Temporary Email Service</p>
    </div>
  </body>
</html>`;

  return { from: RESET_FROM, to, subject: RESET_SUBJECT, html, text };
}

/**
 * Send the reset email. Returns true when the binding accepted the
 * message; false (never throws) when EMAIL is unbound or send failed.
 * Nothing about the token or recipient is logged.
 */
export async function sendPasswordResetEmail(
  env: WorkerEnv,
  to: string,
  resetUrl: string,
): Promise<boolean> {
  if (!env?.EMAIL?.send) return false;
  try {
    await env.EMAIL.send(buildPasswordResetEmail(to, resetUrl));
    return true;
  } catch {
    return false;
  }
}
