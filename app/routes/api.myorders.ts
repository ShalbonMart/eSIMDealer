import type { Route } from "./+types/api.myorders";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { getCurrentUser } from "~/lib/auth";

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  const user = await getCurrentUser(request, env);
  if (!user) return Response.json({ error: "login required" }, { status: 401 });
  if (!env.DB) return Response.json({ user: { email: user.email, name: user.name }, orders: [] });
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS crypto_orders (order_id TEXT PRIMARY KEY, amount_usd REAL, description TEXT, status TEXT, payment_id TEXT, created_at INTEGER, updated_at INTEGER, email TEXT)").run().catch(() => {});
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS deliveries (order_id TEXT PRIMARY KEY, details TEXT, delivered_at INTEGER)").run().catch(() => {});
  const rows = await env.DB.prepare(
    `SELECT o.order_id, o.description, o.status, o.amount_usd, o.created_at,
            CASE WHEN d.order_id IS NULL THEN 0 ELSE 1 END AS delivered
     FROM crypto_orders o LEFT JOIN deliveries d ON d.order_id=o.order_id
     WHERE lower(o.email)=lower(?) OR o.description LIKE ?
     ORDER BY o.created_at DESC LIMIT 100`,
  ).bind(user.email, `%${user.email}%`).all().catch(() => ({ results: [] }));
  return Response.json({ user: { email: user.email, name: user.name }, orders: rows.results ?? [] });
}
