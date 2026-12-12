import type { Route } from "./+types/api.pay";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { autoDeliverSilver } from "~/lib/sp5";

/**
 * Crypto checkout via NOWPayments. Keys live in Worker secrets
 * NOWPAYMENTS_API_KEY / NOWPAYMENTS_IPN_SECRET — never in the repo.
 * POST /api/pay { amountUSD, description } -> { invoiceUrl }
 * POST /api/pay?webhook=1  (NOWPayments IPN, HMAC-SHA512 verified)
 */
async function ensureTable(db: D1Database) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS crypto_orders (order_id TEXT PRIMARY KEY, amount_usd REAL, description TEXT, status TEXT, payment_id TEXT, created_at INTEGER, updated_at INTEGER)",
  ).run();
  await db.prepare("ALTER TABLE crypto_orders ADD COLUMN email TEXT").run().catch(() => {});
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  const url = new URL(request.url);

  if (url.searchParams.get("webhook")) {
    const secret = env.NOWPAYMENTS_IPN_SECRET;
    const sig = request.headers.get("x-nowpayments-sig") ?? "";
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!secret || !body) return new Response("bad", { status: 400 });
    const sorted = Object.keys(body).sort().reduce<Record<string, unknown>>((acc, k) => {
      acc[k] = body[k]; return acc;
    }, {});
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-512" }, false, ["sign"],
    );
    const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(JSON.stringify(sorted)));
    const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
    if (hex !== sig) return new Response("bad signature", { status: 401 });
    if (env.DB) {
      await ensureTable(env.DB);
      await env.DB.prepare(
        "UPDATE crypto_orders SET status=?, payment_id=?, updated_at=? WHERE order_id=?",
      ).bind(String(body.payment_status ?? ""), String(body.payment_id ?? ""), Date.now(), String(body.order_id ?? "")).run();
      // Auto-delivery: paid Silver IP orders provision themselves.
      if (String(body.payment_status) === "finished") {
        const row = await env.DB.prepare("SELECT description FROM crypto_orders WHERE order_id=?")
          .bind(String(body.order_id ?? "")).first<{ description: string }>();
        const pkg = row?.description?.match(/\[pkg:([0-9a-f-]{36})\]/)?.[1];
        if (pkg) await autoDeliverSilver(env, String(body.order_id), pkg).catch(() => false);
        else if (row?.description?.includes("Silver Mobile IP")) {
          await autoDeliverSilver(env, String(body.order_id)).catch(() => false);
        }
      }
    }
    return Response.json({ ok: true });
  }

  const body = (await request.json().catch(() => ({}))) as { amountUSD?: number; description?: string; email?: string };
  const amount = Number(body.amountUSD);
  if (!env.NOWPAYMENTS_API_KEY || !amount || amount <= 0 || amount > 10000) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const orderId = `esd-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const description = String(body.description ?? "eSIMDealer order").slice(0, 200);
  const res = await fetch("https://api.nowpayments.io/v1/invoice", {
    method: "POST",
    headers: { "x-api-key": env.NOWPAYMENTS_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      price_amount: amount,
      price_currency: "usd",
      order_id: orderId,
      order_description: description,
      ipn_callback_url: "https://esimdealer.net/api/pay?webhook=1",
      success_url: `https://esimdealer.net/order?o=${orderId}`,
      cancel_url: "https://esimdealer.net/checkout?cancelled=1",
    }),
  });
  const data = (await res.json().catch(() => null)) as { invoice_url?: string; message?: string } | null;
  if (!data?.invoice_url) {
    return Response.json({ error: data?.message ?? "invoice failed" }, { status: 502 });
  }
  if (env.DB) {
    await ensureTable(env.DB);
    await env.DB.prepare(
      "INSERT INTO crypto_orders (order_id, amount_usd, description, status, created_at, updated_at, email) VALUES (?,?,?,?,?,?,?)",
    ).bind(orderId, amount, description, "waiting", Date.now(), Date.now(), String(body.email ?? "").slice(0,120)).run();
  }
  return Response.json({ invoiceUrl: data.invoice_url, orderId });
}
