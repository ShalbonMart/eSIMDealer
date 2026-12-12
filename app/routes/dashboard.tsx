import * as React from "react";
import { Link } from "react-router";
import type { Route } from "./+types/dashboard";

export function meta({}: Route.MetaArgs) {
  return [{ title: "My Dashboard — eSIMDealer.net" }, { name: "robots", content: "noindex" }];
}

interface Order { order_id: string; description: string; status: string; amount_usd: number; created_at: number; delivered: number }

export default function DashboardPage() {
  const [orders, setOrders] = React.useState<Order[] | null>(null);
  const [email, setEmail] = React.useState("");
  React.useEffect(() => {
    fetch("/api/myorders").then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (r.ok) { setOrders(d.orders ?? []); setEmail(d.user?.email ?? ""); }
      else setOrders([]);
    }).catch(() => setOrders([]));
  }, []);
  const paid = orders?.filter((o) => ["finished", "delivered", "manual"].includes(o.status)).length ?? 0;
  const delivered = orders?.filter((o) => o.delivered).length ?? 0;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="overflow-hidden rounded-3xl bg-[#020b1f] p-6 text-white shadow-2xl ring-1 ring-cyan-400/30 sm:p-8">
        <h1 className="text-3xl font-extrabold">My <span className="text-green-400">Dashboard</span></h1>
        <p className="mt-1 text-sm text-slate-300">{email || "Login kore order, proxy ar delivery ekhane dekho."}</p>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          {[[String(orders?.length ?? 0), "Orders"], [String(paid), "Paid"], [String(delivered), "Delivered"]].map(([n, l]) => (
            <div key={l} className="rounded-2xl bg-white/10 p-4"><div className="text-2xl font-extrabold text-green-400">{n}</div><div className="text-xs text-slate-300">{l}</div></div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/proxy" className="rounded-full bg-green-500 px-5 py-2.5 font-bold text-white hover:brightness-110">Buy Proxy</Link>
          <Link to="/shop" className="rounded-full bg-white/10 px-5 py-2.5 font-bold text-white ring-1 ring-white/30 hover:bg-white/20">Buy eSIM</Link>
          <Link to="/activation" className="rounded-full bg-white/10 px-5 py-2.5 font-bold text-white ring-1 ring-white/30 hover:bg-white/20">Activation</Link>
        </div>
      </div>

      <h2 className="mb-4 mt-8 text-xl font-bold">My Orders</h2>
      {orders === null && <p className="text-sm text-default-500">Loading…</p>}
      {orders?.length === 0 && (
        <div className="rounded-2xl border border-default-200 bg-content1 p-6 text-sm text-default-500">
          Kono order pawa jay ni. Order-er email diye login thakle ekhane dekhabe. Na hole order link-ta khulo.
          <div className="mt-3"><Link to="/login" className="font-bold text-primary">Login →</Link></div>
        </div>
      )}
      <div className="space-y-3">
        {orders?.map((o) => (
          <Link key={o.order_id} to={`/order?o=${o.order_id}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-default-200 bg-content1 p-4 transition hover:border-primary hover:shadow-lg">
            <div>
              <div className="font-semibold">{o.description.replace(/\[pkg:[^\]]+\]/, "")}</div>
              <div className="text-xs text-default-500">${o.amount_usd} · {new Date(o.created_at).toLocaleString()}</div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.delivered ? "bg-green-100 text-green-700" : o.status === "finished" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>
              {o.delivered ? "Delivered ✓" : o.status}
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
