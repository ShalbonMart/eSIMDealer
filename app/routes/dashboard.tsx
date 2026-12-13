import * as React from "react";
import { Link } from "react-router";
import { Header, Footer } from "~/components/site";

export function meta() {
  return [{ title: "Dashboard — eSIMDealer.net" }];
}

type Order = { order_id: string; description: string; status: string; amount_usd: number; created_at: number; delivered: number };

export default function Dashboard() {
  const [user, setUser] = React.useState<{ email: string; name?: string } | null>(null);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [wallet, setWallet] = React.useState<{ balance: number; bkash: string; topups: any[] } | null>(null);
  const [needLogin, setNeedLogin] = React.useState(false);
  const [topAmt, setTopAmt] = React.useState("");
  const [topTrx, setTopTrx] = React.useState("");
  const [topMethod, setTopMethod] = React.useState("bkash");

  const loadWallet = () => fetch("/api/wallet").then((r) => (r.ok ? r.json() : null)).then(setWallet).catch(() => {});
  React.useEffect(() => {
    fetch("/api/myorders").then(async (r) => {
      if (r.status === 401) { setNeedLogin(true); return; }
      const d = await r.json(); setUser(d.user); setOrders(d.orders ?? []);
    }).catch(() => setNeedLogin(true));
    loadWallet();
  }, []);

  const active = orders.filter((o) => o.delivered).length;
  const pending = orders.filter((o) => !o.delivered).length;

  return (
    <div className="min-h-screen bg-[#f6fbf8] dark:bg-neutral-950">
      <Header />
      <main className="mx-auto flex w-full max-w-6xl gap-5 px-3 py-5 sm:px-4">
        <aside className="hidden w-60 shrink-0 rounded-3xl bg-[#005C46] p-4 text-white shadow-xl lg:block">
          <div className="flex items-center gap-3 border-b border-white/15 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-lg font-extrabold">
              {(user?.name ?? user?.email ?? "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate font-extrabold">{user?.name ?? "My Account"}</div>
              <div className="truncate text-xs text-emerald-100/80">{user?.email ?? ""}</div>
            </div>
          </div>
          <nav className="mt-4 space-y-1 text-sm font-bold">
            {[["▦ Dashboard", "/dashboard"], ["⇄ My Proxies", "/dashboard"], ["✉ Temp Mail", "/"], ["👛 Wallet", "/dashboard"], ["🧾 My Orders", "/dashboard"]].map(([label, to], i) => (
              <Link key={label} to={to} className={`block rounded-2xl px-3 py-2.5 ${i === 0 ? "bg-white text-[#005C46]" : "text-emerald-50 hover:bg-white/10"}`}>{label}</Link>
            ))}
          </nav>
          <div className="mt-6 rounded-2xl bg-white/10 p-3 text-xs leading-relaxed text-emerald-50">
            Real 4G/5G mobile IPs, instant delivery, change location anytime.
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-default-500">Manage your proxies, wallet and orders.</p>

          {needLogin ? (
            <div className="mt-6 rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm dark:bg-neutral-900">
              <p className="font-bold">Dashboard dekhte login koro</p>
              <Link to="/login" className="mt-4 inline-block rounded-full bg-[#007A5E] px-6 py-2.5 font-extrabold text-white">Log in</Link>
            </div>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  ["Wallet Balance", `৳${(wallet?.balance ?? 0).toLocaleString()}`],
                  ["Total Orders", String(orders.length)],
                  ["Active / Delivered", String(active)],
                  ["Pending", String(pending)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="text-xs font-bold uppercase tracking-wider text-default-500">{label}</div>
                    <div className="mt-1 text-2xl font-extrabold text-[#007A5E]">{value}</div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <h2 className="font-extrabold">👛 Add Balance — bKash / Nagad</h2>
                <p className="mt-1 text-sm text-default-500">Send Money: <b className="text-foreground">{wallet?.bkash ?? "01337407497"}</b> — tarpor amount + Transaction ID dao.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <select value={topMethod} onChange={(e) => setTopMethod(e.target.value)} className="rounded-2xl border border-default-200 bg-transparent px-3 py-2.5 font-bold">
                    <option value="bkash">bKash</option><option value="nagad">Nagad</option>
                  </select>
                  <input value={topAmt} onChange={(e) => setTopAmt(e.target.value)} type="number" placeholder="Amount ৳" className="w-32 rounded-2xl border border-default-200 px-3 py-2.5 font-semibold outline-none focus:border-emerald-400" />
                  <input value={topTrx} onChange={(e) => setTopTrx(e.target.value)} placeholder="Transaction ID" className="min-w-44 flex-1 rounded-2xl border border-default-200 px-3 py-2.5 font-semibold uppercase outline-none focus:border-emerald-400" />
                  <button className="rounded-2xl bg-[#007A5E] px-5 py-2.5 font-extrabold text-white hover:brightness-110"
                    onClick={async () => {
                      const r = await fetch("/api/wallet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: Number(topAmt), trx: topTrx, method: topMethod }) });
                      const d = await r.json().catch(() => ({}));
                      alert(d.ok ? "Topup request pathano hoyeche ✅" : (d.error ?? "Failed"));
                      if (d.ok) { setTopAmt(""); setTopTrx(""); loadWallet(); }
                    }}>Add Balance</button>
                </div>
                {(wallet?.topups ?? []).slice(0, 5).map((tp: any) => (
                  <div key={tp.id} className="mt-2 flex justify-between text-sm text-default-500"><span>{tp.method} · {tp.trx}</span><span>৳{tp.amount_bdt} · <b>{tp.status}</b></span></div>
                ))}
              </div>

              <h2 className="mt-6 text-lg font-extrabold">My Orders</h2>
              {orders.length === 0 ? (
                <div className="mt-3 rounded-3xl border border-dashed border-emerald-200 bg-white p-8 text-center text-default-500 dark:bg-neutral-900">Ekhono kono order nai.</div>
              ) : (
                <div className="mt-3 space-y-2">
                  {orders.map((o) => (
                    <div key={o.order_id} className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                      <div className="min-w-0">
                        <div className="truncate font-bold">{o.description}</div>
                        <div className="text-xs text-default-500">{o.order_id} · {new Date(o.created_at).toLocaleString()}</div>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${o.delivered ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {o.delivered ? "Delivered" : o.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
