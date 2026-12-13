import type { Route } from "./+types/api.admin";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { getCurrentUser } from "~/lib/auth";
import { autoDeliverSilver } from "~/lib/sp5";
import { ensureWalletTables } from "./api.wallet";

const ADMIN_EMAILS = ["mamunkhan333089@gmail.com"];

async function requireAdmin(request: Request, env: ReturnType<typeof Object>) {
  const user = await getCurrentUser(request, env as never);
  return user && ADMIN_EMAILS.includes(user.email.toLowerCase()) ? user : null;
}

async function ensure(db: D1Database) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS crypto_orders (order_id TEXT PRIMARY KEY, amount_usd REAL, description TEXT, status TEXT, payment_id TEXT, created_at INTEGER, updated_at INTEGER)",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS deliveries (order_id TEXT PRIMARY KEY, details TEXT, delivered_at INTEGER)",
  ).run();
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  if (!(await requireAdmin(request, env))) return Response.json({ error: "admin only" }, { status: 403 });
  if (!env.DB) return Response.json({ orders: [] });
  await ensure(env.DB);
  const rows = await env.DB.prepare(
    `SELECT o.*, d.details AS delivery FROM crypto_orders o
     LEFT JOIN deliveries d ON d.order_id = o.order_id
     ORDER BY o.created_at DESC LIMIT 100`,
  ).all();
  await ensureWalletTables(env.DB);
  const topups = await env.DB.prepare("SELECT * FROM topups ORDER BY id DESC LIMIT 50").all();
  return Response.json({ orders: rows.results ?? [], topups: topups.results ?? [] });
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  if (!(await requireAdmin(request, env))) return Response.json({ error: "admin only" }, { status: 403 });
  if (!env.DB) return Response.json({ error: "no db" }, { status: 500 });
  await ensure(env.DB);
  const body = (await request.json().catch(() => ({}))) as {
    orderId?: string; details?: string; amountUSD?: number; description?: string; topupId?: number; topupAction?: string;
  };
  if (body.topupId && body.topupAction) {
    await ensureWalletTables(env.DB);
    const tp = await env.DB.prepare("SELECT * FROM topups WHERE id=? AND status='pending'").bind(body.topupId)
      .first<{ email: string; amount_bdt: number }>();
    if (!tp) return Response.json({ error: "topup not pending" }, { status: 400 });
    if (body.topupAction === "approve") {
      await env.DB.prepare("UPDATE topups SET status='approved' WHERE id=?").bind(body.topupId).run();
      await env.DB.prepare("INSERT INTO wallets (email, balance_bdt) VALUES (?,?) ON CONFLICT(email) DO UPDATE SET balance_bdt=balance_bdt+excluded.balance_bdt")
        .bind(tp.email, tp.amount_bdt).run();
    } else {
      await env.DB.prepare("UPDATE topups SET status='rejected' WHERE id=?").bind(body.topupId).run();
    }
    return Response.json({ ok: true });
  }
  // Manual order (WhatsApp sale) creation
  if (body.description && body.amountUSD) {
    const orderId = `manual-${Date.now()}`;
    await env.DB.prepare(
      "INSERT INTO crypto_orders (order_id, amount_usd, description, status, created_at, updated_at) VALUES (?,?,?,?,?,?)",
    ).bind(orderId, body.amountUSD, body.description.slice(0, 200), "manual", Date.now(), Date.now()).run();
    return Response.json({ ok: true, orderId });
  }
  // Retry auto-delivery for a paid proxy order (e.g. after SP5 top-up)
  if (body.orderId && !body.details) {
    const row = await env.DB.prepare("SELECT description, status FROM crypto_orders WHERE order_id=?")
      .bind(body.orderId).first<{ description: string; status: string }>();
    const pkg = row?.description?.match(/\[pkg:([0-9a-f-]{36})\]/)?.[1];
    if (!pkg) return Response.json({ error: "not an auto-delivery order" }, { status: 400 });
    const ok = await autoDeliverSilver(env, body.orderId, pkg).catch(() => false);
    return Response.json({ ok, error: ok ? undefined : "SP5 balance/stock check koro" });
  }
  if (!body.orderId || !body.details) return Response.json({ error: "bad request" }, { status: 400 });
  await env.DB.prepare(
    "INSERT INTO deliveries (order_id, details, delivered_at) VALUES (?,?,?) ON CONFLICT(order_id) DO UPDATE SET details=excluded.details, delivered_at=excluded.delivered_at",
  ).bind(body.orderId, body.details.slice(0, 2000), Date.now()).run();
  await env.DB.prepare("UPDATE crypto_orders SET status='delivered', updated_at=? WHERE order_id=?")
    .bind(Date.now(), body.orderId).run();
  return Response.json({ ok: true });
}
