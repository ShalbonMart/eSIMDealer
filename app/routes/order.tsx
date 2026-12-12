import * as React from "react";
import type { Route } from "./+types/order";

export function meta({}: Route.MetaArgs) {
  return [{ title: "My Order — eSIMDealer.net" }, { name: "robots", content: "noindex" }];
}

export default function OrderPage() {
  const [data, setData] = React.useState<Record<string, any> | null>(null);
  const [locations, setLocations] = React.useState<any[] | null>(null);
  const [msg, setMsg] = React.useState("");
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

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold">My Order</h1>
      <p className="mb-6 text-sm text-default-500">
        এই পেজের লিঙ্কটা সেভ করে রাখুন — delivery (eSIM QR / IP details) এখানেই পাবেন।
      </p>
      {!order && <p className="text-sm text-default-500">Loading…</p>}
      {order && (
        <div className="rounded-2xl border border-default-200 bg-content1 p-5">
          <div className="font-semibold">{order.description}</div>
          <div className="mt-1 text-xs text-default-500">Status: {order.status}</div>
          {!delivered && (
            <p className="mt-4 text-sm text-amber-600">
              Payment confirm হলে delivery এই পেজেই দেখাবে। Proxy auto-delivery হয়, eSIM আমরা পাঠিয়ে দিলেই এখানে আসবে।
            </p>
          )}
          {delivered && (
            <>
              <pre className="mt-4 whitespace-pre-wrap break-all rounded-xl bg-default-100 p-4 text-xs">
                {proxy ? JSON.stringify(proxy, null, 2) : (() => { try { return JSON.stringify(JSON.parse(order.delivery), null, 2); } catch { return order.delivery; } })()}
              </pre>
              <p className="mt-2 text-xs text-default-500">
                HTTP port আর SOCKS5 port দুটোই উপরে আছে — যেটা লাগবে সেটা ব্যবহার করুন।
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button className="rounded-xl bg-primary px-4 py-2 font-semibold text-white"
                  onClick={async () => {
                    const d = await act("locations");
                    setLocations(d.locations ?? d ?? []);
                  }}>
                  Change IP / State
                </button>
                <a className="rounded-xl bg-[#25D366] px-4 py-2 font-semibold text-white"
                  href="https://wa.me/8801337407497?text=Proxy%20renew%20korte%20chai" target="_blank" rel="noreferrer">
                  Renew / Extend
                </a>
              </div>
              {msg && <p className="mt-3 text-sm text-green-600">{msg}</p>}
              {locations && (
                <div className="mt-4 grid max-h-80 gap-2 overflow-auto">
                  {locations.length === 0 && <p className="text-sm text-default-500">No other location available right now.</p>}
                  {locations.map((l: any) => (
                    <button key={l.id} className="rounded-xl border border-default-200 px-3 py-2 text-left text-sm hover:border-primary"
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
      )}
    </main>
  );
}
