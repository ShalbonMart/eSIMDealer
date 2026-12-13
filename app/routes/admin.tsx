import * as React from "react";
import { Link } from "react-router";
import { LayoutDashboard, Package, Globe, ShoppingBag, RefreshCw } from "lucide-react";
import type { Route } from "./+types/admin";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Admin — eSIMDealer.net" }, { name: "robots", content: "noindex" }];
}
interface Order {
  order_id: string; amount_usd: number; description: string; status: string;
  created_at: number; delivery?: string | null; email?: string | null;
}

export default function AdminPage() {
  const [orders, setOrders] = React.useState<Order[] | null>(null);
  const [topups, setTopups] = React.useState<any[]>([]);
  const [error, setError] = React.useState("");
  const [details, setDetails] = React.useState<Record<string, string>>({});
  const [manualDesc, setManualDesc] = React.useState("");
  const [manualAmt, setManualAmt] = React.useState("");
  const [filter, setFilter] = React.useState("all");
  const [search, setSearch] = React.useState("");

  const load = React.useCallback(() => {
    fetch("/api/admin").then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError("Admin only — mamunkhan333089@gmail.com diye login koro (menu theke)."); setOrders([]); }
      else { setOrders(d.orders ?? []); setTopups(d.topups ?? []); }
    }).catch(() => setOrders([]));
  }, []);
  React.useEffect(load, [load]);

  async function deliver(orderId: string) {
    const text = details[orderId]?.trim();
    if (!text) return alert("Delivery details lekho (QR / IP:Port User Pass)");
    await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, details: text }) });
    load();
  }
  async function autoDeliver(orderId: string) {
    const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }) });
    const d = await r.json().catch(() => ({}));
    alert(d.ok ? "Auto-delivered ✅" : (d.error ?? "Failed — SP5 balance check koro"));
    load();
  }
  async function addManual() {
    if (!manualDesc || !manualAmt) return;
    await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: manualDesc, amountUSD: Number(manualAmt) }) });
    setManualDesc(""); setManualAmt(""); load();
  }

  const total = orders?.length ?? 0;
  const paid = orders?.filter((o) => ["finished", "delivered", "manual"].includes(o.status)).length ?? 0;
  const delivered = orders?.filter((o) => o.delivery).length ?? 0;
  const attention = orders?.filter((o) => o.status === "finished" && !o.delivery).length ?? 0;
  const revenue = orders?.filter((o) => ["finished", "delivered"].includes(o.status))
    .reduce((s, o) => s + Number(o.amount_usd || 0), 0) ?? 0;
  const shown = orders?.filter((o) => {
    if (filter === "attention" && !(o.status === "finished" && !o.delivery)) return false;
    if (filter === "delivered" && !o.delivery) return false;
    if (filter === "pending" && o.delivery) return false;
    if (search && !`${o.description} ${o.email ?? ""} ${o.order_id}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }) ?? [];
  const inputCls = "w-full rounded-2xl border border-default-200 bg-content1 px-3.5 py-2.5 text-sm outline-none focus:border-green-400";

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-6 sm:py-8 lg:grid-cols-[240px_1fr]">
      <aside className="h-fit overflow-hidden rounded-3xl bg-[#020b1f] p-4 text-white shadow-2xl ring-1 ring-cyan-400/30 lg:sticky lg:top-24">
        <div className="px-2 py-2">
          <div className="font-extrabold">Admin Panel</div>
          <div className="text-xs text-slate-400">eSIMDealer.net</div>
        </div>
        <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
          {[
            { to: "/admin", label: "Orders", icon: Package, active: true },
            { to: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
            { to: "/proxy", label: "Proxy Page", icon: Globe },
            { to: "/shop", label: "Shop", icon: ShoppingBag },
          ].map(({ to, label, icon: Icon, active }) => (
            <Link key={label} to={to}
              className={`flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${active ? "bg-green-500 text-white shadow-lg shadow-green-500/30" : "text-slate-300 hover:bg-white/10"}`}>
              <Icon className="h-4 w-4" /> {label}
              {label === "Orders" && attention > 0 && (
                <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-extrabold">{attention}</span>
              )}
            </Link>
          ))}
        </nav>
        <button onClick={load} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 px-3.5 py-2.5 text-sm font-bold hover:bg-white/20">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </aside>

      <section>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
          {[
            [String(total), "Total Orders", "text-cyan-500"],
            [String(paid), "Paid", "text-blue-500"],
            [String(delivered), "Delivered", "text-green-500"],
            [String(attention), "Needs Attention", "text-red-500"],
            [`$${revenue.toFixed(2)}`, "Revenue", "text-violet-500"],
          ].map(([n, l, c]) => (
            <div key={l} className="rounded-3xl border border-default-200 bg-content1 p-4 shadow-sm">
              <div className={`text-2xl font-extrabold ${c}`}>{n}</div>
              <div className="mt-1 text-xs font-semibold text-default-500">{l}</div>
            </div>
          ))}
        </div>

        {error && <div className="mt-5 rounded-3xl bg-red-50 p-4 text-sm font-semibold text-red-600 dark:bg-red-950/40">{error}</div>}

        <div className="mt-5 flex flex-wrap gap-2 rounded-3xl border border-default-200 bg-content1 p-4 shadow-sm">
          <input className={`${inputCls} min-w-52 flex-1`} placeholder="Manual order (e.g. Silver IP - customer WhatsApp)" value={manualDesc} onChange={(e) => setManualDesc(e.target.value)} />
          <input className={`${inputCls} w-28`} placeholder="USD" type="number" value={manualAmt} onChange={(e) => setManualAmt(e.target.value)} />
          <button onClick={addManual} className="rounded-2xl bg-green-500 px-5 py-2.5 font-extrabold text-white hover:brightness-110">Add Order</button>
        </div>

        {topups.filter((tp) => tp.status === "pending").length > 0 && (
          <div className="mt-5 rounded-3xl border border-amber-300 bg-amber-50 p-4 dark:bg-amber-950/30">
            <h2 className="font-extrabold">💰 Wallet Topup Requests</h2>
            <div className="mt-3 space-y-2">
              {topups.filter((tp) => tp.status === "pending").map((tp) => (
                <div key={tp.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-3 text-sm dark:bg-neutral-900">
                  <span><b>৳{tp.amount_bdt}</b> · {tp.method} · {tp.trx} · {tp.email}</span>
                  <span className="flex gap-2">
                    <button className="rounded-full bg-green-600 px-4 py-1.5 font-extrabold text-white"
                      onClick={async () => { await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topupId: tp.id, topupAction: "approve" }) }); load(); }}>Approve</button>
                    <button className="rounded-full bg-red-100 px-4 py-1.5 font-extrabold text-red-600"
                      onClick={async () => { await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topupId: tp.id, topupAction: "reject" }) }); load(); }}>Reject</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-extrabold">Orders</h1>
          <div className="flex flex-wrap items-center gap-1.5">
            {[["all", "All"], ["attention", "Needs Attention"], ["pending", "Pending"], ["delivered", "Delivered"]].map(([k, l]) => (
              <button key={k} onClick={() => setFilter(k)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${filter === k ? "bg-green-500 text-white" : "bg-default-100 hover:bg-default-200"}`}>
                {l}
              </button>
            ))}
            <input className="w-44 rounded-full border border-default-200 bg-content1 px-3.5 py-1.5 text-sm outline-none focus:border-green-400"
              placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {orders === null && <p className="mt-4 text-sm text-default-500">Loading…</p>}
        {shown.length === 0 && orders !== null && !error && (
          <div className="mt-4 rounded-3xl border border-default-200 bg-content1 p-6 text-sm text-default-500 shadow-sm">Kono order nai.</div>
        )}
        <div className="mt-4 space-y-3">
          {shown.map((o) => (
            <article key={o.order_id} className="rounded-3xl border border-default-200 bg-content1 p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold">{o.description.replace(/\[pkg:[^\]]+\]/, "")}</div>
                  <div className="mt-0.5 text-xs text-default-500">
                    ${o.amount_usd} · {new Date(o.created_at).toLocaleString()}{o.email ? ` · ${o.email}` : ""} · {o.order_id}
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${o.delivery ? "bg-green-100 text-green-700" : o.status === "finished" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                  {o.delivery ? "Delivered ✓" : o.status}
                </span>
              </div>
              {o.delivery
                ? <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-2xl bg-[#020b1f] p-3.5 text-xs text-green-300">{o.delivery}</pre>
                : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {o.status === "finished" && (
                      <button onClick={() => autoDeliver(o.order_id)}
                        className="rounded-2xl bg-blue-600 px-4 py-2.5 font-extrabold text-white hover:brightness-110">Auto Deliver</button>
                    )}
                    <input className={`${inputCls} min-w-52 flex-1`} placeholder="Delivery details (eSIM QR / IP:Port User Pass)"
                      value={details[o.order_id] ?? ""} onChange={(e) => setDetails({ ...details, [o.order_id]: e.target.value })} />
                    <button onClick={() => deliver(o.order_id)}
                      className="rounded-2xl bg-green-600 px-4 py-2.5 font-extrabold text-white hover:brightness-110">Deliver</button>
                  </div>
                )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
