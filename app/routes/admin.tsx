import * as React from "react";
import type { Route } from "./+types/admin";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Admin — eSIMDealer.net" }, { name: "robots", content: "noindex" }];
}

interface Order {
  order_id: string; amount_usd: number; description: string; status: string;
  created_at: number; delivery?: string | null;
}

export default function AdminPage() {
  const [orders, setOrders] = React.useState<Order[] | null>(null);
  const [error, setError] = React.useState("");
  const [details, setDetails] = React.useState<Record<string, string>>({});
  const [manualDesc, setManualDesc] = React.useState("");
  const [manualAmt, setManualAmt] = React.useState("");

  const load = React.useCallback(() => {
    fetch("/api/admin").then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError("Admin only — mamunkhan333089@gmail.com diye login koro (menu theke)."); setOrders([]); }
      else setOrders(d.orders ?? []);
    }).catch(() => setOrders([]));
  }, []);
  React.useEffect(load, [load]);

  async function deliver(orderId: string) {
    const text = details[orderId]?.trim();
    if (!text) return alert("Proxy details lekho (IP:Port User Pass)");
    await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, details: text }) });
    load();
  }

  async function addManual() {
    if (!manualDesc || !manualAmt) return;
    await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: manualDesc, amountUSD: Number(manualAmt) }) });
    setManualDesc(""); setManualAmt(""); load();
  }

  const inputCls = "w-full rounded-xl border border-default-200 bg-content1 px-3 py-2 text-sm outline-none focus:border-primary";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold">Admin Dashboard</h1>
      <p className="mb-6 text-sm text-default-500">Order dekho, proxy delivery daw, manual (WhatsApp) order add koro.</p>
      {error && <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/40">{error}</div>}

      <div className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-default-200 bg-content1 p-4">
        <input className={`${inputCls} flex-1`} placeholder="Manual order (e.g. Silver IP - customer WhatsApp)" value={manualDesc} onChange={(e) => setManualDesc(e.target.value)} />
        <input className={`${inputCls} w-28`} placeholder="USD" type="number" value={manualAmt} onChange={(e) => setManualAmt(e.target.value)} />
        <button onClick={addManual} className="rounded-xl bg-primary px-4 py-2 font-semibold text-white">Add</button>
      </div>

      {orders === null && <p className="text-sm text-default-500">Loading…</p>}
      {orders?.length === 0 && !error && <p className="text-sm text-default-500">Kono order nai ekhono.</p>}
      <div className="space-y-4">
        {orders?.map((o) => (
          <div key={o.order_id} className="rounded-2xl border border-default-200 bg-content1 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold">{o.description}</div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${o.status === "delivered" || o.status === "finished" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                {o.status}
              </span>
            </div>
            <div className="mt-1 text-xs text-default-500">
              ${o.amount_usd} · {new Date(o.created_at).toLocaleString()} · {o.order_id}
            </div>
            {o.delivery
              ? <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-default-100 p-3 text-xs">{o.delivery}</pre>
              : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {(o.status === "finished") && (
                    <button onClick={async () => {
                        const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ orderId: o.order_id }) });
                        const d = await r.json().catch(() => ({}));
                        alert(d.ok ? "Auto-delivered ✅" : (d.error ?? "Failed — SP5 balance check koro"));
                        load();
                      }} className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white">Auto Deliver</button>
                  )}
                  <input className={`${inputCls} flex-1`} placeholder="IP:Port  User  Pass  (delivery details)"
                    value={details[o.order_id] ?? ""} onChange={(e) => setDetails({ ...details, [o.order_id]: e.target.value })} />
                  <button onClick={() => deliver(o.order_id)} className="rounded-xl bg-green-600 px-4 py-2 font-semibold text-white">Deliver</button>
                </div>
              )}
          </div>
        ))}
      </div>
    </main>
  );
}
