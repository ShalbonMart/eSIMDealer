import type { Route } from "./+types/api.proxy";
import { workerEnvContext } from "~/lib/cloudflare-env";

/**
 * Proxy shop API — server-side only. The supplier API key lives in the
 * Worker secret PROXY_SELLER_KEY and never reaches the browser.
 * Customers only ever see countries, periods and our marked-up price
 * (supplier price x2 = 100% margin). Balance/account data is stripped.
 *
 * GET  /api/proxy?type=ipv4|isp|ipv6|mobile  -> { countries, periods }
 * POST /api/proxy { type, countryId, periodId, quantity }
 *      -> { priceUSD, priceBDT, quantity }
 */
const MARKUP = 2;
const BDT_RATE = 120;
const TYPES = ["ipv4", "isp", "ipv6", "mobile"] as const;

async function supplier(env: { PROXY_SELLER_KEY?: string }, path: string, body?: unknown) {
  const key = env.PROXY_SELLER_KEY;
  if (!key) return null;
  const res = await fetch(`https://proxy-seller.com/personal/api/v2/${key}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "User-Agent": "eSIMDealer/1.0" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => null)) as
    | { status?: string; data?: Record<string, unknown> }
    | null;
  if (!json || json.status !== "success") return null;
  return json.data ?? null;
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  const type = new URL(request.url).searchParams.get("type") ?? "ipv4";
  if (!TYPES.includes(type as (typeof TYPES)[number])) {
    return Response.json({ error: "bad type" }, { status: 400 });
  }
  const data = await supplier(env, `reference/list/${type}`);
  const items = (data?.items ?? {}) as {
    country?: { id: string; name: string }[];
    period?: { id: string; name: string }[];
  };
  const countries = (items.country ?? []).slice().sort((a, b) =>
    a.id === "USA" ? -1 : b.id === "USA" ? 1 : a.name.localeCompare(b.name),
  );
  return Response.json(
    { countries, periods: items.period ?? [] },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  const body = (await request.json().catch(() => ({}))) as {
    type?: string; countryId?: string; periodId?: string; quantity?: number;
  };
  const type = body.type ?? "ipv4";
  if (!TYPES.includes(type as (typeof TYPES)[number]) || !body.countryId || !body.periodId) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const quantity = Math.min(100, Math.max(1, Math.floor(body.quantity ?? 1)));
  const data = await supplier(env, "order/calc", {
    sectionCode: type,
    countryId: body.countryId,
    periodId: body.periodId,
    quantity,
    customTargetName: "general",
    ...(type === "mobile" ? { mobileServiceType: "shared", rotationId: 5, ...(body.countryId === "USA" ? { operatorId: "t_mobile_usa" } : {}) } : {}),
  });
  const total = typeof data?.total === "number" ? data.total : null;
  if (total === null) return Response.json({ error: "price unavailable" }, { status: 502 });
  const priceUSD = Math.round(total * MARKUP * 100) / 100;
  return Response.json({
    priceUSD,
    priceBDT: Math.round(priceUSD * BDT_RATE),
    quantity,
  });
}
