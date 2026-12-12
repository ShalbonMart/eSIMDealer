import { Globe, ShieldCheck, Zap, Check, MapPin, Clock, CreditCard, LayoutDashboard } from "lucide-react";
import * as React from "react";
import { Link } from "react-router";
import type { Route } from "./+types/proxy";
import { useLang } from "~/lib/i18n";
import catalog from "~/lib/sp5-catalog.json";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Buy USA Proxy — Mobile, ISP, IPv4, IPv6 — eSIMDealer.net" },
    { property: "og:url", content: "https://esimdealer.net/proxy" },
    { tagName: "link", rel: "canonical", href: "https://esimdealer.net/proxy" },
  ];
}

const FAMILIES = ["Silver", "Golden", "Nitro", "Turbo", "Injection", "Turbo Injection"] as const;
const FAM: Record<string, { tag: [string, string]; desc: [string, string]; ring: string }> = {
  Silver: { tag: ["Monthly best", "মাসিক সেরা"], desc: ["Budget mobile IP, weekly/monthly", "সাশ্রয়ী মোবাইল IP"], ring: "ring-slate-300/40" },
  Golden: { tag: ["Most popular", "সবচেয়ে জনপ্রিয়"], desc: ["Choose state, HTTP + SOCKS5", "State বেছে নিন, HTTP + SOCKS5"], ring: "ring-amber-300/40" },
  Nitro: { tag: ["Lowest price", "সবচেয়ে সস্তা"], desc: ["Cheapest real mobile IP", "সবচেয়ে কম দামের মোবাইল IP"], ring: "ring-cyan-300/40" },
  Turbo: { tag: ["Fastest 5G", "দ্রুততম 5G"], desc: ["Premium 5G speed", "প্রিমিয়াম 5G স্পিড"], ring: "ring-violet-300/40" },
  Injection: { tag: ["No password", "পাসওয়ার্ড ছাড়া"], desc: ["IP-auth, HTTP only", "IP-auth, শুধু HTTP"], ring: "ring-green-300/40" },
  "Turbo Injection": { tag: ["Fast + IP-auth", "দ্রুত + IP-auth"], desc: ["Fastest 5G, IP-auth", "দ্রুত 5G, IP-auth"], ring: "ring-pink-300/40" },
};
const STATES = ["Florida", "California", "New York", "Texas", "Illinois", "Georgia", "Arizona", "Nevada", "New Jersey", "Washington", "Colorado", "Massachusetts", "Pennsylvania"];
const ISP_TYPES = [
  { id: "isp", icon: "🏠", en: "ISP Proxy", bn: "ISP প্রক্সি", d: ["Real Residential ISP IP", "আসল Residential ISP IP"] },
  { id: "ipv4", icon: "🗄️", en: "IPv4 Proxy", bn: "IPv4 প্রক্সি", d: ["Fast Datacenter IPv4", "দ্রুত Datacenter IPv4"] },
  { id: "ipv6", icon: "💠", en: "IPv6 Proxy", bn: "IPv6 প্রক্সি", d: ["Budget IPv6 Proxy", "সাশ্রয়ী IPv6 প্রক্সি"] },
] as const;
interface Ref { countries: { id: string; name: string }[]; periods: { id: string; name: string }[] }

async function pay(amountUSD: number, description: string) {
  const r = await fetch("/api/pay", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amountUSD, description }) });
  const d = await r.json().catch(() => ({}));
  if (d.invoiceUrl) window.location.href = d.invoiceUrl;
  else alert(d.error ?? "Crypto unavailable right now");
}

export default function ProxyPage() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const [family, setFamily] = React.useState<string>("Silver");
  const [pkgId, setPkgId] = React.useState("");
  const [state, setState] = React.useState("Florida");
  const [ispType, setIspType] = React.useState<string>("isp");
  const [ref, setRef] = React.useState<Ref | null>(null);
  const [country, setCountry] = React.useState("USA");
  const [period, setPeriod] = React.useState("1m");
  const [qty, setQty] = React.useState(1);
  const [price, setPrice] = React.useState<{ usd: number; bdt: number } | null>(null);
  const [loading, setLoading] = React.useState(false);
  const famPkgs = catalog.filter((c) => c.family === family);
  const sel = catalog.find((c) => c.id === pkgId && c.family === family) ?? famPkgs[famPkgs.length - 1];

  React.useEffect(() => {
    fetch(`/api/proxy?type=${ispType}`).then((r) => r.json()).then((d: Ref) => {
      setRef(d);
      if (!d.countries.some((c) => c.id === country)) setCountry(d.countries[0]?.id ?? "USA");
    }).catch(() => setRef({ countries: [], periods: [] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ispType]);

  React.useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      fetch("/api/proxy", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: ispType, countryId: country, periodId: period, quantity: qty }) })
        .then((r) => r.json()).then((d) => setPrice(d.priceUSD ? { usd: d.priceUSD, bdt: d.priceBDT } : null))
        .catch(() => setPrice(null)).finally(() => setLoading(false));
    }, 350);
    return () => clearTimeout(t);
  }, [ispType, country, period, qty]);

  const pill = (active: boolean) =>
    `rounded-full px-3.5 py-2 text-sm font-bold transition ${active ? "bg-green-500 text-white shadow-lg shadow-green-500/30" : "bg-white/10 text-slate-200 hover:bg-white/20"}`;
  const selectCls = "w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-sm text-white outline-none [&>option]:text-black";

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#020b1f] text-white shadow-2xl ring-1 ring-cyan-400/30">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col justify-center">
            <span className="w-fit rounded-full bg-green-500/15 px-3 py-1 text-xs font-bold text-green-300 ring-1 ring-green-400/40">
              {bn ? "আসল USA মোবাইল নেটওয়ার্ক" : "Real USA Mobile Network"}
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              Buy <span className="text-green-400">USA</span> Proxy
            </h1>
            <p className="mt-3 text-slate-300">
              {bn ? "T-Mobile / AT&T / Verizon 4G-5G IP। Payment-এর সাথে সাথে auto-delivery, IP ও state change ফ্রি।"
                  : "T-Mobile / AT&T / Verizon 4G-5G IP. Instant auto-delivery, free IP & state change."}
            </p>
            <ul className="mt-5 space-y-2 text-sm font-semibold">
              {[
                bn ? "সাথে সাথে ডেলিভারি — অপেক্ষা নেই" : "Instant delivery — no waiting",
                bn ? "15GB/day, GB meter নেই" : "15GB/day, no per-GB meter",
                bn ? "HTTP + SOCKS5 দুটোই" : "HTTP + SOCKS5 included",
                bn ? "Crypto payment (USDT/BTC)" : "Crypto payment (USDT/BTC)",
              ].map((x) => (
                <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-green-400" />{x}</li>
              ))}
            </ul>
            <Link to="/dashboard" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold ring-1 ring-white/25 transition hover:bg-white/20">
              <LayoutDashboard className="h-4 w-4" /> {bn ? "আমার Dashboard" : "My Dashboard"}
            </Link>
          </div>

          <div className="rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/15 backdrop-blur sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold">{bn ? "IP কিনুন" : "Buy IP"}</h2>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-xs font-bold text-cyan-300 ring-1 ring-cyan-400/40">{bn ? "৩ ধাপ" : "3 steps"}</span>
            </div>
            <div className="mt-5 text-xs font-bold uppercase tracking-wider text-cyan-300">1 · Plan</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {FAMILIES.map((f) => (
                <button key={f} onClick={() => { setFamily(f); setPkgId(""); }} className={pill(family === f)}>{f}</button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">{bn ? FAM[family].desc[1] : FAM[family].desc[0]}</p>
            <div className="mt-5 text-xs font-bold uppercase tracking-wider text-cyan-300">2 · {bn ? "মেয়াদ" : "Duration"}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {famPkgs.map((c) => (
                <button key={c.id} onClick={() => setPkgId(c.id)} className={pill(sel?.id === c.id)}>{c.duration}</button>
              ))}
            </div>
            <div className="mt-5 text-xs font-bold uppercase tracking-wider text-cyan-300">3 · State</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {STATES.map((st) => (
                <button key={st} onClick={() => setState(st)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${state === st ? "bg-cyan-500 text-white" : "bg-white/10 text-slate-200 hover:bg-white/20"}`}>
                  {st}
                </button>
              ))}
            </div>
            {sel && (
              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
                <div>
                  <div className="text-sm text-slate-300">{sel.family} · {sel.duration} · {state}</div>
                  <div className="text-4xl font-extrabold text-green-400">৳{sel.bdt.toLocaleString()}</div>
                  <div className="text-sm text-slate-400">≈ ${sel.usd} · {bn ? "সাথে সাথে delivery" : "instant delivery"}</div>
                </div>
                <button onClick={() => pay(sel.usd, `${sel.family} Mobile IP ${sel.duration} ${state} [pkg:${sel.id}]`)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-7 py-3.5 font-extrabold text-white shadow-lg shadow-green-500/30 transition hover:brightness-110">
                  <CreditCard className="h-5 w-5" /> {bn ? "ক্রিপ্টো দিয়ে কিনুন" : "Buy with Crypto"}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 text-center lg:grid-cols-4">
        {[
          [<Zap key="i" className="mx-auto h-5 w-5 text-green-500" />, bn ? "সাথে সাথে" : "Instant", bn ? "Payment-এর পরেই delivery" : "Delivery after payment"],
          [<MapPin key="i" className="mx-auto h-5 w-5 text-cyan-500" />, "13+ States", bn ? "ফ্রি state change" : "Free state change"],
          [<Clock key="i" className="mx-auto h-5 w-5 text-violet-500" />, "15GB/day", bn ? "GB meter নেই" : "No per-GB meter"],
          [<ShieldCheck key="i" className="mx-auto h-5 w-5 text-blue-500" />, "24/7", bn ? "সাপোর্ট" : "Support"],
        ].map(([icon, a, b]) => (
          <div key={String(a)} className="rounded-3xl border border-default-200 bg-content1 p-4 shadow-sm">
            {icon}
            <div className="mt-1 font-extrabold">{a}</div>
            <div className="text-xs text-default-500">{b}</div>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold">{bn ? "সব মোবাইল IP প্যাকেজ" : "All Mobile IP Packages"}</h2>
        <p className="mt-1 text-sm text-default-500">{bn ? "প্রতিটা plan-এর সব মেয়াদ একসাথে।" : "Every plan, every duration, in one place."}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {FAMILIES.map((f) => (
            <article key={f} className={`rounded-3xl bg-[#04122e] p-5 text-white shadow-lg ring-1 ${FAM[f].ring}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-extrabold">{f}</h3>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold">{bn ? FAM[f].tag[1] : FAM[f].tag[0]}</span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{bn ? FAM[f].desc[1] : FAM[f].desc[0]}</p>
              <div className="mt-4 space-y-2">
                {catalog.filter((c) => c.family === f).map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 ring-1 ring-white/10">
                    <span className="text-sm font-semibold">{c.duration}</span>
                    <span className="text-sm"><b className="text-green-400">৳{c.bdt.toLocaleString()}</b> <span className="text-slate-400">≈${c.usd}</span></span>
                    <button onClick={() => pay(c.usd, `${c.family} Mobile IP ${c.duration} [pkg:${c.id}]`)}
                      className="rounded-full bg-green-500 px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:brightness-110">
                      {bn ? "কিনুন" : "Buy"}
                    </button>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 overflow-hidden rounded-[2rem] bg-[#020b1f] p-6 text-white shadow-2xl ring-1 ring-cyan-400/30 sm:p-8">
        <h2 className="text-2xl font-extrabold">ISP · IPv4 · IPv6 Proxy</h2>
        <p className="mt-1 text-sm text-slate-300">{bn ? "দেশ, মেয়াদ, পরিমাণ বেছে নিন — দাম সাথে সাথে দেখাবে।" : "Pick country, period and quantity — price updates instantly."}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {ISP_TYPES.map((t) => (
            <button key={t.id} onClick={() => setIspType(t.id)}
              className={`rounded-3xl p-5 text-left ring-1 transition ${ispType === t.id ? "bg-green-500/15 ring-green-400" : "bg-white/[0.06] ring-white/15 hover:ring-cyan-300/60"}`}>
              <div className="text-3xl">{t.icon}</div>
              <div className="mt-2 font-extrabold">{bn ? t.bn : t.en}</div>
              <div className="text-sm text-slate-300">{bn ? t.d[1] : t.d[0]}</div>
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-cyan-300">{bn ? "দেশ" : "Country"}</span>
            <select className={selectCls} value={country} onChange={(e) => setCountry(e.target.value)}>
              {(ref?.countries ?? [{ id: "USA", name: "USA" }]).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-cyan-300">{bn ? "মেয়াদ" : "Period"}</span>
            <select className={selectCls} value={period} onChange={(e) => setPeriod(e.target.value)}>
              {(ref?.periods ?? [{ id: "1m", name: "1 Month" }]).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-cyan-300">{bn ? "পরিমাণ" : "Quantity"}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-10 w-10 rounded-xl bg-white/10 font-bold hover:bg-white/20">−</button>
              <span className="min-w-10 text-center font-extrabold">{qty}</span>
              <button onClick={() => setQty(Math.min(100, qty + 1))} className="h-10 w-10 rounded-xl bg-white/10 font-bold hover:bg-white/20">+</button>
            </div>
          </label>
        </div>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
          <div>
            <div className="text-xs text-slate-400">{bn ? "মোট দাম" : "Total price"}</div>
            <div className="text-4xl font-extrabold text-green-400">{loading ? "…" : price ? `৳${price.bdt.toLocaleString()}` : "—"}</div>
            {price && !loading && <div className="text-sm text-slate-400">≈ ${price.usd.toFixed(2)} USD</div>}
          </div>
          <button disabled={!price} onClick={() => price && pay(price.usd, `Proxy ${ispType} ${country} ${period} x${qty}`)}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-7 py-3.5 font-extrabold text-white shadow-lg shadow-green-500/30 transition hover:brightness-110 disabled:opacity-50">
            <CreditCard className="h-5 w-5" /> {bn ? "ক্রিপ্টো দিয়ে কিনুন" : "Buy with Crypto"}
          </button>
        </div>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          ["1", bn ? "Plan বেছে নিন" : "Pick a plan", bn ? "Plan, মেয়াদ আর state বেছে Crypto দিয়ে pay করুন।" : "Choose plan, duration and state, pay with Crypto."],
          ["2", bn ? "সাথে সাথে IP পাবেন" : "Get IP instantly", bn ? "Payment confirm হলেই My Order page-এ IP:Port, User, Pass।" : "IP:Port, user & pass appear on My Order page."],
          ["3", bn ? "IP / State change" : "Change IP / State", bn ? "Dashboard থেকে যেকোনো সময় ফ্রি change করুন।" : "Change free anytime from your dashboard."],
        ].map(([n, t, d]) => (
          <div key={n} className="rounded-3xl border border-default-200 bg-content1 p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-500/15 font-extrabold text-green-600">{n}</div>
            <div className="mt-3 font-bold">{t}</div>
            <p className="mt-1 text-sm text-default-500">{d}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-3xl border border-default-200 bg-content1 p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-extrabold">{bn ? "সাধারণ প্রশ্ন" : "FAQ"}</h2>
        {[
          [bn ? "কোন carrier-এর IP?" : "Which carriers?", bn ? "T-Mobile, AT&T, Verizon — আসল মোবাইল নেটওয়ার্ক।" : "T-Mobile, AT&T, Verizon — real mobile networks."],
          [bn ? "HTTP নাকি SOCKS5?" : "HTTP or SOCKS5?", bn ? "Golden/Silver/Turbo-তে দুটোই, Injection HTTP only, Nitro SOCKS5।" : "Golden/Silver/Turbo both, Injection HTTP only, Nitro SOCKS5."],
          [bn ? "State change করা যাবে?" : "Can I change state?", bn ? "হ্যাঁ, My Order page থেকে ফ্রি।" : "Yes, free from My Order page."],
          [bn ? "Renew করা যাবে?" : "Can I renew?", bn ? "হ্যাঁ, মেয়াদ শেষের আগে renew করলে একই IP থাকবে।" : "Yes, renew before expiry to keep the same IP."],
        ].map(([q, a]) => (
          <div key={q} className="border-t border-default-100 py-3 first:border-0">
            <div className="font-semibold">{q}</div>
            <p className="text-sm text-default-500">{a}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 overflow-hidden rounded-[2rem] bg-[#020b1f] p-6 text-center text-white shadow-2xl ring-1 ring-cyan-400/30 sm:p-8">
        <Globe className="mx-auto h-8 w-8 text-green-400" />
        <div className="mt-2 text-2xl font-extrabold sm:text-3xl">{bn ? "এখনই IP নিন" : "Get Your IP Now"}</div>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">{bn ? "Plan বেছে Crypto দিয়ে pay করুন, সাথে সাথে delivery।" : "Pick a plan, pay with Crypto, instant delivery."}</p>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="mt-5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-3 font-extrabold text-white transition hover:brightness-110">
          {bn ? "শুরু করুন" : "Get Started"} →
        </button>
      </section>
    </main>
  );
}
