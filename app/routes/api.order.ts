import type { Route } from "./+types/api.order";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { sp5, ensureDeliveryTables } from "~/lib/sp5";

/** Customer order page API. Ownership = knowing the order id link. */
async function getOrder(env: ReturnType<typeof Object>, orderId: string) {
  const e = env as { DB?: D1Database };
  if (!e.DB) return null;
  await ensureDeliveryTables(e.DB);
  return e.DB.prepare(
    `SELECT o.order_id, o.description, o.status, o.amount_usd, d.details AS delivery, d.sp5_id
     FROM crypto_orders o LEFT JOIN deliveries d ON d.order_id=o.order_id WHERE o.order_id=?`,
  ).bind(orderId).first<Record<string, unknown>>();
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  const orderId = new URL(request.url).searchParams.get("o") ?? "";
  const order = await getOrder(env, orderId);
  if (!order) return Response.json({ error: "not found" }, { status: 404 });
  let proxy = null;
  if (order.sp5_id) {
    const r = await sp5(env, `/proxies/${order.sp5_id}`);
    if (r.ok) proxy = r.data;
  }
  return Response.json({ order, proxy });
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  const body = (await request.json().catch(() => ({}))) as {
    o?: string; action?: string; parentProxyId?: number;
  };
  const order = await getOrder(env, body.o ?? "");
  if (!order?.sp5_id) return Response.json({ error: "no proxy yet" }, { status: 400 });
  if (body.action === "locations") {
    const r = await sp5(env, `/proxies/${order.sp5_id}/locations`);
    return Response.json(r.data ?? { locations: [] });
  }
  if (body.action === "change" && body.parentProxyId) {
    const r = await sp5(env, `/proxies/${order.sp5_id}`, {
      method: "PUT", body: JSON.stringify({ parentProxyId: body.parentProxyId }),
    });
    return Response.json({ ok: r.ok, data: r.data });
  }
  if (body.action === "renewal-options") {
    const r = await sp5(env, `/proxies/${order.sp5_id}/renewal-options`);
    return Response.json(r.data ?? {});
  }
  return Response.json({ error: "bad action" }, { status: 400 });
}
