import type { Route } from "./+types/api.myorders";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { getCurrentUser } from "~/lib/auth";
import { ensureDeliveryTables } from "~/lib/sp5";

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  const user = await getCurrentUser(request, env);
  if (!user) return Response.json({ error: "login required" }, { status: 401 });
  if (!env.DB) return Response.json({ orders: [] });
  await ensureDeliveryTables(env.DB);
  await env.DB.prepare("ALTER TABLE crypto_orders ADD COLUMN email TEXT").run().catch(() => {});
  const rows = await env.DB.prepare(
    `SELECT o.order_id, o.description, o.status, o.amount_usd, o.created_at,
            CASE WHEN d.order_id IS NULL THEN 0 ELSE 1 END AS delivered
     FROM crypto_orders o LEFT JOIN deliveries d ON d.order_id=o.order_id
     WHERE lower(o.email)=lower(?) OR o.description LIKE ?
     ORDER BY o.created_at DESC LIMIT 100`,
  ).bind(user.email, `%${user.email}%`).all();
  return Response.json({ user: { email: user.email, name: user.name }, orders: rows.results ?? [] });
}
