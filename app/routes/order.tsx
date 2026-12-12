import * as React from "react";
import { Link } from "react-router";
import { LayoutDashboard, Package, Globe, ShoppingBag, ArrowLeft, RefreshCw } from "lucide-react";
import type { Route } from "./+types/order";

export function meta({}: Route.MetaArgs) {
  return [{ title: "My Order — eSIMDealer.net" }, { name: "robots", content: "noindex" }];
}

export default function OrderPage() {
  const [data, setData] = React.useState<Record<string, any> | null>(null);
  const [locations, setLocations] = React.useState<any[] | null>(null);
  const [msg, setMsg] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const orderId = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).get("o") ?? "" : "";

  const load = React.useCallback(() => {
    if (!orderId) return;
    fetch(`/api/order?o=${encodeURIComponent(orderId)}`)
      .then((r) => r.json()).then(setData).catch(() => {});
  }, [orderId]);
  React.useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    const r = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ o: orderId, action, ...extra }) });
    return r.json().catch(() => ({}));
  }

  const order = data?.order;
  const proxy = data?.proxy?.proxy ?? data?.proxy;
  const delivered = order?.delivery || proxy;
  const deliveryText = proxy
    ? JSON.stringify(proxy, null, 2)
    : order?.delivery
      ? (() => { try { return JSON.stringify(JSON.parse(order.delivery), null, 2); } catch { return order.delivery; } })()
      : "";

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-6 sm:py-8 lg:grid-cols-[240px_1fr]">
      <aside className="h-fit overflow-hidden rounded-3xl bg-[#020b1f] p-4 text-white shadow-2xl ring-1 ring-cyan-400/30 lg:sticky lg:top-24">
        <div className="px-2 py-2 font-extrabold">My Account</div>
        <nav className="mt-2 flex gap-1 overflow-x-auto lg:flex-col">
          {[
            { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
            { to: "/dashboard", label: "My Orders", icon: Package, active: true },
            { to: "/proxy", label: "Buy Proxy", icon: Globe },
            { to: "/shop", label: "Buy eSIM", icon: ShoppingBag },
          ].map(({ to, label, icon: Icon, active }) => (
            <Link key={label} to={to}
              className={`flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${active ? "bg-green-500 text-white shadow-lg shadow-green-500/30" : "text-slate-300 hover:bg-white/10"}`}>
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
      </aside>

      <section>
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">
          <ArrowLeft className="h-4 w-4" /> My Orders
        </Link>
        {!order && <p className="mt-6 text-sm text-default-500">Loading…</p>}
        {order && (
          <div className="mt-4 overflow-hidden rounded-3xl border border-default-200 bg-content1 shadow-sm">
            <div className="bg-[#020b1f] p-5 text-white sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-xl font-extrabold">{order.description.replace(/\[pkg:[^\]]+\]/, "")}</h1>
                  <div className="mt-1 text-xs text-slate-400">Order {order.order_id} · ${order.amount_usd}</div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${delivered ? "bg-green-500 text-white" : "bg-amber-400 text-black"}`}>
                  {delivered ? "Delivered ✓" : order.status}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-bold">
                {["Paid", "Processing", "Delivered"].map((step, i) => {
                  const done = delivered ? true : i === 0 && ["finished", "manual"].includes(order.status);
                  return (
                    <div key={step} className={`rounded-2xl px-2 py-2.5 ring-1 ${done ? "bg-green-500/20 text-green-300 ring-green-400/50" : "bg-white/5 text-slate-400 ring-white/10"}`}>
                      {done ? "✓ " : ""}{step}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {!delivered && (
                <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                  <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
                  Payment confirm hole delivery ekhanei dekhabe. Proxy auto-delivery hoy, eSIM amra pathiye dilei asbe. Page-ta auto-refresh hocche…
                </div>
              )}
              {delivered && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-extrabold">Delivery Details</h2>
                    <button onClick={() => { navigator.clipboard?.writeText(deliveryText); setCopied(true); }}
                      className="rounded-full bg-default-100 px-3.5 py-1.5 text-xs font-extrabold hover:bg-default-200">
                      {copied ? "Copied ✓" : "Copy"}
                    </button>
                  </div>
                  <pre className="mt-3 whitespace-pre-wrap break-all rounded-2xl bg-[#020b1f] p-4 text-xs leading-relaxed text-green-300">{deliveryText}</pre>
                  <p className="mt-2 text-xs text-default-500">HTTP port ar SOCKS5 port dutai upore ache — jeta lagbe seta bebohar korun. Ei page-er link save kore rakhun.</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button className="rounded-full bg-primary px-5 py-2.5 font-bold text-white hover:brightness-110"
                      onClick={async () => {
                        const d = await act("locations");
                        setLocations(d.locations ?? d ?? []);
                      }}>
                      Change IP / State
                    </button>
                    <Link to="/proxy" className="rounded-full bg-green-500 px-5 py-2.5 font-bold text-white hover:brightness-110">Buy More</Link>
                  </div>
                  {msg && <p className="mt-3 text-sm font-semibold text-green-600">{msg}</p>}
                  {locations && (
                    <div className="mt-4 grid max-h-80 gap-2 overflow-auto">
                      {locations.length === 0 && <p className="text-sm text-default-500">No other location available right now.</p>}
                      {locations.map((l: any) => (
                        <button key={l.id} className="rounded-2xl border border-default-200 px-3.5 py-2.5 text-left text-sm font-semibold hover:border-green-400"
                          onClick={async () => {
                            const r = await act("change", { parentProxyId: l.id });
                            setMsg(r.ok ? "Location changed ✅" : "Change failed, try again.");
                            setLocations(null); load();
                          }}>
                          {[l.city_name ?? l.city, l.country_name ?? l.country, l.provider_name ?? l.provider, l.technology, l.rotation_time]
                            .filter(Boolean).join(" · ") || `Location ${l.id}`}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
