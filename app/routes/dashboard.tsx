import * as React from "react";
import { Link } from "react-router";
import { LayoutDashboard, Package, Globe, ShoppingBag, Zap, LifeBuoy, Mail } from "lucide-react";
import type { Route } from "./+types/dashboard";

export function meta({}: Route.MetaArgs) {
  return [{ title: "My Dashboard — eSIMDealer.net" }, { name: "robots", content: "noindex" }];
}
interface Order { order_id: string; description: string; status: string; amount_usd: number; created_at: number; delivered: number }

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, active: true },
  { to: "/proxy", label: "Buy Proxy", icon: Globe },
  { to: "/shop", label: "Buy eSIM", icon: ShoppingBag },
  { to: "/activation", label: "Activation", icon: Zap },
  { to: "/help", label: "Help", icon: LifeBuoy },
  { to: "/", label: "Temp Mail", icon: Mail },
];

export default function DashboardPage() {
  const [orders, setOrders] = React.useState<Order[] | null>(null);
  const [email, setEmail] = React.useState("");
  const [filter, setFilter] = React.useState("all");
  const [wallet, setWallet] = React.useState<{ balance: number; bkash: string; topups: any[] } | null>(null);
  const [topAmt, setTopAmt] = React.useState("");
  const [topTrx, setTopTrx] = React.useState("");
  const [topMethod, setTopMethod] = React.useState("bkash");
  const loadWallet = () => fetch("/api/wallet").then((r) => r.ok ? r.json() : null).then(setWallet).catch(() => {});
  React.useEffect(() => { loadWallet(); }, []);
  React.useEffect(() => {
    fetch("/api/myorders").then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (r.ok) { setOrders(d.orders ?? []); setEmail(d.user?.email ?? ""); }
      else setOrders([]);
    }).catch(() => setOrders([]));
  }, []);
  const paid = orders?.filter((o) => ["finished", "delivered", "manual"].includes(o.status)).length ?? 0;
  const delivered = orders?.filter((o) => o.delivered).length ?? 0;
  const pending = (orders?.length ?? 0) - delivered;
  const shown = orders?.filter((o) =>
    filter === "all" ? true : filter === "delivered" ? o.delivered : !o.delivered) ?? [];

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-6 sm:py-8 lg:grid-cols-[240px_1fr]">
      <aside className="h-fit overflow-hidden rounded-3xl bg-[#020b1f] p-4 text-white shadow-2xl ring-1 ring-cyan-400/30 lg:sticky lg:top-24">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-500/20 font-extrabold text-green-300">
            {(email[0] ?? "M").toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">{email || "My Account"}</div>
            <div className="text-xs text-slate-400">eSIMDealer.net</div>
          </div>
        </div>
        <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
          {NAV.map(({ to, label, icon: Icon, active }) => (
            <Link key={to} to={to}
              className={`flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${active ? "bg-green-500 text-white shadow-lg shadow-green-500/30" : "text-slate-300 hover:bg-white/10"}`}>
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
      </aside>

      <section>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            [String(orders?.length ?? 0), "Total Orders", "text-cyan-500"],
            [String(paid), "Paid", "text-blue-500"],
            [String(delivered), "Delivered", "text-green-500"],
            [String(Math.max(0, pending)), "Pending", "text-amber-500"],
          ].map(([n, l, c]) => (
            <div key={l} className="rounded-3xl border border-default-200 bg-content1 p-5 shadow-sm">
              <div className={`text-3xl font-extrabold ${c}`}>{n}</div>
              <div className="mt-1 text-xs font-semibold text-default-500">{l}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-3xl border border-default-200 bg-content1 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-default-500">Wallet Balance</div>
              <div className="text-3xl font-extrabold text-green-600">৳{(wallet?.balance ?? 0).toLocaleString()}</div>
            </div>
            <div className="text-sm text-default-500">bKash / Nagad Send Money: <b className="text-foreground">{wallet?.bkash ?? "01337407497"}</b></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <select value={topMethod} onChange={(e) => setTopMethod(e.target.value)} className="rounded-2xl border border-default-200 bg-content1 px-3 py-2.5 font-bold">
              <option value="bkash">bKash</option><option value="nagad">Nagad</option>
            </select>
            <input value={topAmt} onChange={(e) => setTopAmt(e.target.value)} type="number" placeholder="Amount ৳" className="w-32 rounded-2xl border border-default-200 px-3 py-2.5 font-semibold outline-none focus:border-green-400" />
            <input value={topTrx} onChange={(e) => setTopTrx(e.target.value)} placeholder="Transaction ID" className="min-w-44 flex-1 rounded-2xl border border-default-200 px-3 py-2.5 font-semibold uppercase outline-none focus:border-green-400" />
            <button className="rounded-2xl bg-green-600 px-5 py-2.5 font-extrabold text-white hover:brightness-110"
              onClick={async () => {
                const r = await fetch("/api/wallet", { method: "POST", headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ amount: Number(topAmt), trx: topTrx, method: topMethod }) });
                const d = await r.json().catch(() => ({}));
                alert(d.ok ? "Topup request pathano hoyeche ✅ Admin approve korlei balance jog hobe." : (d.error ?? "Failed"));
                if (d.ok) { setTopAmt(""); setTopTrx(""); loadWallet(); }
              }}>Add Balance</button>
          </div>
          {(wallet?.topups ?? []).length > 0 && (
            <div className="mt-3 space-y-1 text-sm text-default-500">
              {wallet!.topups.slice(0, 5).map((tp: any) => (
                <div key={tp.id} className="flex justify-between"><span>{tp.method} · {tp.trx}</span><span>৳{tp.amount_bdt} · <b>{tp.status}</b></span></div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-xl font-extrabold"><Package className="h-5 w-5 text-green-500" /> My Orders</h1>
          <div className="flex gap-1.5">
            {[["all", "All"], ["delivered", "Delivered"], ["pending", "Pending"]].map(([k, l]) => (
              <button key={k} onClick={() => setFilter(k)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${filter === k ? "bg-green-500 text-white" : "bg-default-100 hover:bg-default-200"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {orders === null && <p className="mt-4 text-sm text-default-500">Loading…</p>}
        {shown.length === 0 && orders !== null && (
          <div className="mt-4 rounded-3xl border border-default-200 bg-content1 p-6 text-sm text-default-500 shadow-sm">
            Kono order nai. Order-er email diye login thakle ekhane dekhabe.
            <div className="mt-3 flex gap-2">
              <Link to="/proxy" className="rounded-full bg-green-500 px-4 py-2 font-bold text-white">Buy Proxy</Link>
              <Link to="/login" className="rounded-full bg-default-100 px-4 py-2 font-bold">Login</Link>
            </div>
          </div>
        )}
        <div className="mt-4 space-y-3">
          {shown.map((o) => (
            <Link key={o.order_id} to={`/order?o=${o.order_id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-default-200 bg-content1 p-4 shadow-sm transition hover:border-green-400 hover:shadow-lg">
              <div className="min-w-0">
                <div className="truncate font-bold">{o.description.replace(/\[pkg:[^\]]+\]/, "")}</div>
                <div className="text-xs text-default-500">${o.amount_usd} · {new Date(o.created_at).toLocaleString()}</div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${o.delivered ? "bg-green-100 text-green-700" : o.status === "finished" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>
                {o.delivered ? "Delivered ✓" : o.status}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
