/**
 * SP5 reseller auto-delivery. Key in Worker secret SP5_API_KEY only.
 * Silver 30 days package id verified via GET /packages 2026-12-13.
 */
export const SILVER_30D = "70d9db94-ad38-49cc-bf62-17a2deff1170";
const BASE = "https://sp5proxies.com/api/v1/reseller";

export async function sp5(env: { SP5_API_KEY?: string }, path: string, init: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.SP5_API_KEY ?? ""}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

export async function ensureDeliveryTables(db: D1Database) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS deliveries (order_id TEXT PRIMARY KEY, details TEXT, delivered_at INTEGER)",
  ).run();
  await db.prepare("ALTER TABLE deliveries ADD COLUMN sp5_id TEXT").run().catch(() => {});
}

/** Buy Silver 30d and store delivery for an order. Idempotent per order. */
export async function autoDeliverSilver(
  env: { SP5_API_KEY?: string; DB?: D1Database },
  orderId: string,
  packageId: string = SILVER_30D,
): Promise<boolean> {
  if (!env.DB || !env.SP5_API_KEY) return false;
  await ensureDeliveryTables(env.DB);
  const existing = await env.DB.prepare("SELECT details FROM deliveries WHERE order_id=?")
    .bind(orderId).first();
  if (existing) return true;
  const order = await env.DB.prepare("SELECT description FROM crypto_orders WHERE order_id=?")
    .bind(orderId).first<{ description: string }>().catch(() => null);
  const qty = Math.max(1, Math.min(10, Number(order?.description?.match(/ x(\d+) /)?.[1] ?? 1)));
  const bought: unknown[] = [];
  let firstId = "";
  for (let i = 0; i < qty; i++) {
    const { ok, data } = await sp5(env, "/proxies", {
      method: "POST",
      headers: { "Idempotency-Key": `esd-${orderId}-${i}`.slice(0, 200) },
      body: JSON.stringify({ packageId, country: "United States", protocol: "HTTP" }),
    });
    if (!ok || !data) return false;
    const rec = ((data as Record<string, unknown>).proxy ?? data) as Record<string, unknown>;
    if (!firstId) firstId = String(rec.id ?? "");
    bought.push(rec);
  }
  const rec = { id: firstId };
  const details = JSON.stringify(qty === 1 ? bought[0] : bought, null, 2);
  await env.DB.prepare(
    "INSERT OR IGNORE INTO deliveries (order_id, details, delivered_at, sp5_id) VALUES (?,?,?,?)",
  ).bind(orderId, details, Date.now(), String(rec.id ?? "")).run();
  await env.DB.prepare("UPDATE crypto_orders SET status='delivered', updated_at=? WHERE order_id=?")
    .bind(Date.now(), orderId).run();
  return true;
}
