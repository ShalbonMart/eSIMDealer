import type { Route } from "./+types/api.wallet";
import { workerEnvContext } from "~/lib/cloudflare-env";
import { getCurrentUser } from "~/lib/auth";

export const BKASH_NUMBER = "01337407497";

export async function ensureWalletTables(db: D1Database) {
  await db.prepare("CREATE TABLE IF NOT EXISTS wallets (email TEXT PRIMARY KEY, balance_bdt INTEGER NOT NULL DEFAULT 0)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS topups (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, amount_bdt INTEGER, trx TEXT UNIQUE, method TEXT, status TEXT DEFAULT 'pending', created_at INTEGER)").run();
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  const user = await getCurrentUser(request, env);
  if (!user) return Response.json({ error: "login required" }, { status: 401 });
  if (!env.DB) return Response.json({ balance: 0, topups: [], bkash: BKASH_NUMBER });
  await ensureWalletTables(env.DB);
  const w = await env.DB.prepare("SELECT balance_bdt FROM wallets WHERE lower(email)=lower(?)").bind(user.email).first<{ balance_bdt: number }>();
  const rows = await env.DB.prepare("SELECT id, amount_bdt, trx, method, status, created_at FROM topups WHERE lower(email)=lower(?) ORDER BY id DESC LIMIT 20").bind(user.email).all();
  return Response.json({ balance: w?.balance_bdt ?? 0, topups: rows.results ?? [], bkash: BKASH_NUMBER });
}

export async function action({ request, context }: Route.ActionArgs) {
  const env = context.get(workerEnvContext);
  const user = await getCurrentUser(request, env);
  if (!user) return Response.json({ error: "login required" }, { status: 401 });
  if (!env.DB) return Response.json({ error: "unavailable" }, { status: 503 });
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const amount = Math.floor(Number(body.amount));
  const trx = String(body.trx ?? "").trim().toUpperCase();
  const method = body.method === "nagad" ? "nagad" : "bkash";
  if (!amount || amount < 50 || amount > 100000) return Response.json({ error: "Amount ৳50–100,000" }, { status: 400 });
  if (trx.length < 6) return Response.json({ error: "Sothik Transaction ID din" }, { status: 400 });
  await ensureWalletTables(env.DB);
  try {
    await env.DB.prepare("INSERT INTO topups (email, amount_bdt, trx, method, created_at) VALUES (?,?,?,?,?)")
      .bind(user.email, amount, trx, method, Date.now()).run();
  } catch {
    return Response.json({ error: "Ei Transaction ID agei use hoyeche" }, { status: 409 });
  }
  return Response.json({ ok: true });
}
