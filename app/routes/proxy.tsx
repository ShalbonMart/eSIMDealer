import { Globe, ShieldCheck, Zap, Check, MapPin, Clock, CreditCard, LayoutDashboard } from "lucide-react";
import * as React from "react";
import { Link } from "react-router";
import type { Route } from "./+types/proxy";
import { useLang } from "~/lib/i18n";
import catalog from "~/lib/sp5-catalog.json";
import { Button, Card, Chip, Input } from "@heroui/react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Mega Bump Proxy — USA Mobile IP for Mega Bump — eSIMDealer.net" },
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
  const [wizard, setWizard] = React.useState(false);
  const [step, setStep] = React.useState(1);
  const [protocol, setProtocol] = React.useState("SOCKS5");
  const [auth, setAuth] = React.useState("userpass");
  const [wqty, setWqty] = React.useState(1);
  const gen = (n: number) => Array.from({ length: n }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]).join("");
  const [puser, setPuser] = React.useState(() => "user" + Math.random().toString(36).slice(2, 8));
  const [ppass, setPpass] = React.useState(() => Math.random().toString(36).slice(2, 12));
  const [showPass, setShowPass] = React.useState(false);
  const [whitelistIp, setWhitelistIp] = React.useState("");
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
        <div className="relative grid gap-8 p-6 sm:p-10 ">
          <div className="flex flex-col justify-center">
            <Chip color="success" variant="soft" size="sm" className="w-fit font-bold">
              {bn ? "আসল USA মোবাইল নেটওয়ার্ক" : "Real USA Mobile Network"}
            </Chip>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              <span className="text-green-400">Mega Bump</span> Proxy
            </h1>
            <p className="mt-3 text-slate-300">
              {bn ? "Mega Bump-এর জন্য আসল USA মোবাইল IP — T-Mobile / AT&T / Verizon 4G-5G। Payment-এর সাথে সাথে auto-delivery, IP ও state change ফ্রি।"
                  : "Real USA mobile IP built for Mega Bump — T-Mobile / AT&T / Verizon 4G-5G. Instant auto-delivery, free IP & state change."}
            </p>
            <ul className="mt-5 space-y-2 text-sm font-semibold">
              {[
                bn ? "সাথে সাথে ডেলিভারি — অপেক্ষা নেই" : "Instant delivery — no waiting",
                bn ? "Plan অনুযায়ী bandwidth" : "Bandwidth by plan",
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

          <div className="mt-2 flex flex-wrap gap-3">
            <button onClick={() => { setStep(1); setWizard(true); }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-4 text-lg font-extrabold text-white shadow-lg shadow-green-500/40 transition hover:brightness-110">
              <CreditCard className="h-5 w-5" /> + {bn ? "নতুন Proxy কিনুন" : "Buy New Proxy"}
            </button>
          </div>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 text-center lg:grid-cols-4">
        {[
          [<Zap key="i" className="mx-auto h-5 w-5 text-green-500" />, bn ? "সাথে সাথে" : "Instant", bn ? "Payment-এর পরেই delivery" : "Delivery after payment"],
          [<MapPin key="i" className="mx-auto h-5 w-5 text-cyan-500" />, "13+ States", bn ? "ফ্রি state change" : "Free state change"],
          [<Clock key="i" className="mx-auto h-5 w-5 text-violet-500" />, bn ? "Plan অনুযায়ী" : "By Plan", bn ? "Bandwidth plan অনুযায়ী" : "Bandwidth depends on plan"],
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
        <h2 className="text-2xl font-extrabold">{bn ? "Mega Bump Proxy Plan" : "Mega Bump Proxy Plans"}</h2>
        <p className="mt-1 text-sm text-default-500">{bn ? "Plan বেছে নিলেই popup-এ configure করে কিনতে পারবেন।" : "Pick a plan — configure and buy in the popup."}</p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {FAMILIES.map((f) => {
            const pkgs = catalog.filter((c) => c.family === f);
            const min = pkgs.reduce((a, c) => c.usd < a.usd ? c : a, pkgs[0]);
            const accent = f === "Golden" ? "bg-amber-400" : f === "Turbo" ? "bg-slate-800" : f === "Nitro" ? "bg-emerald-500" : f === "Silver" ? "bg-slate-300" : f === "Injection" ? "bg-pink-500" : "bg-violet-500";
            return (
              <div key={f} className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-lg dark:border-white/10 dark:bg-white/5">
                <span className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-xl dark:border-white/10 dark:bg-neutral-800">🌐</span>
                  <span className="text-xl font-extrabold">{f} Package</span>
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-500 dark:border-white/10 dark:bg-neutral-800">{pkgs.length} plans</span>
                </div>
                <div className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">{FAM[f].tag[bn ? 1 : 0]}</div>
                <div className="text-slate-500">{FAM[f].desc[bn ? 1 : 0]}</div>
                <div className="mt-3 font-extrabold">Starting from ৳{min.bdt.toLocaleString()} <span className="font-semibold text-slate-400">/ {min.duration}</span></div>
                <div className="mt-3">
                  {["Mega Bump Ready", f === "Injection" || f === "Turbo Injection" ? "HTTP only" : f === "Nitro" ? "SOCKS5 only" : "HTTP + SOCKS5", "IP Rotation"].map((chip) => (
                    <span key={chip} className="mb-2 mr-2 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1.5 text-sm text-slate-600 dark:bg-white/10 dark:text-slate-300">✓ {chip}</span>
                  ))}
                </div>
                <button onClick={() => { setFamily(f); setPkgId(""); setStep(1); setWizard(true); }}
                  className="mt-2 h-12 w-full rounded-lg bg-emerald-700 font-extrabold text-white transition hover:bg-emerald-800">
                  {bn ? "এখনই কিনুন" : "Buy Now"} ›
                </button>
              </div>
            );
          })}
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
    
      {wizard && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-2 backdrop-blur-sm sm:p-4" onClick={() => setWizard(false)}>
          <div className="flex max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl dark:bg-neutral-900 dark:text-white" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 pt-5 sm:px-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-2xl font-extrabold">Buy Proxy</div>
                  <div className="text-slate-500">{step === 1 ? "Select the proxy family that fits your needs" : step === 2 ? `Set up your ${family} Proxy configuration` : "Choose your plan duration and complete purchase"}</div>
                  <div className="mt-2 h-0.5 w-24 rounded bg-emerald-600" />
                </div>
                <button onClick={() => setWizard(false)} className="text-xl text-slate-500 hover:text-slate-900 dark:hover:text-white">✕</button>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-4">
                {["1 Choose Proxy Type", "2 Configure Your Proxy", "3 Select Duration & Complete"].map((label, i) => (
                  <div key={label}>
                    <div className={`h-1 rounded-full ${step >= i + 1 ? "bg-emerald-700" : "bg-slate-200 dark:bg-white/15"}`} />
                    <div className={`mt-2 text-xs font-bold sm:text-sm ${step === i + 1 ? "" : "text-slate-400"}`}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8">
              {step === 1 && (
                <div className="grid gap-5 md:grid-cols-2">
                  {FAMILIES.map((f) => {
                    const pkgs = catalog.filter((c) => c.family === f);
                    const min = pkgs.reduce((a, c) => c.usd < a.usd ? c : a, pkgs[0]);
                    const active = family === f;
                    const accent = f === "Golden" ? "bg-amber-400" : f === "Turbo" ? "bg-slate-800" : f === "Nitro" ? "bg-emerald-500" : f === "Silver" ? "bg-slate-300" : f === "Injection" ? "bg-pink-500" : "bg-violet-500";
                    return (
                      <button key={f} onClick={() => { setFamily(f); setPkgId(""); }}
                        className={`relative overflow-hidden rounded-xl border p-5 text-left transition ${active ? "border-2 border-emerald-600 bg-emerald-50 dark:bg-emerald-500/10" : "border-slate-200 bg-slate-50 hover:border-emerald-300 dark:border-white/10 dark:bg-white/5"}`}>
                        <span className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
                        {active && <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md bg-white font-bold text-emerald-600 shadow">✓</span>}
                        <div className="flex items-center gap-3">
                          <span className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-xl dark:border-white/10 dark:bg-neutral-800">🌐</span>
                          <span className="text-xl font-extrabold">{f} Package</span>
                          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-500 dark:border-white/10 dark:bg-neutral-800">{pkgs.length} plans</span>
                        </div>
                        <div className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">{FAM[f].tag[bn ? 1 : 0]}</div>
                        <div className="text-slate-500">{FAM[f].desc[bn ? 1 : 0]}</div>
                        <div className="mt-3 font-extrabold">Starting from ${min.usd} <span className="font-semibold text-slate-400">/ {min.duration}</span></div>
                        <div className="mt-3 space-y-2">
                          {["Bandwidth by Plan", f === "Injection" || f === "Turbo Injection" ? "HTTP only" : f === "Nitro" ? "SOCKS5 only" : "HTTP + SOCKS5", "IP Rotation", "Instant Delivery"].map((chip) => (
                            <span key={chip} className="mr-2 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1.5 text-sm text-slate-600 dark:bg-white/10 dark:text-slate-300">✓ {chip}</span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 2 && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-xl dark:border-white/10 dark:bg-neutral-800">🌐</span>
                        <div><div className="text-xl font-extrabold">{family} Proxy</div><div className="text-sm text-slate-500">{FAM[family].desc[bn ? 1 : 0]}</div></div>
                      </div>
                      <div className="font-extrabold">Starting from ${Math.min(...famPkgs.map((c) => c.usd))}</div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                      {[["Network", "T-Mobile / AT&T / Verizon"], ["States", "13+ USA"], ["Protocol", protocol], ["Auth", auth === "userpass" ? "Username/Password" : "IP Whitelist"]].map(([k, v]) => (
                        <div key={k}><div className="text-xs text-slate-400">{k}</div><div className="font-bold">{v}</div></div>
                      ))}
                    </div>
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold">Location Settings</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="text-sm font-bold">Country
                      <select className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 font-semibold dark:border-white/15 dark:bg-neutral-800" value="United States" disabled><option>United States</option></select>
                    </label>
                    <label className="text-sm font-bold">State
                      <select className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 font-semibold dark:border-white/15 dark:bg-neutral-800" value={state} onChange={(e) => setState(e.target.value)}>
                        {STATES.map((st) => <option key={st}>{st}</option>)}
                      </select>
                      <span className="mt-1 block text-xs font-normal text-slate-400">Order-er por free state change korte parben.</span>
                    </label>
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold">Protocol</h3>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {["SOCKS5", "HTTP"].map((pr) => (
                      <button key={pr} onClick={() => setProtocol(pr)} className={`h-12 rounded-lg border-2 font-extrabold ${protocol === pr ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10" : "border-slate-200 dark:border-white/10"}`}>{protocol === pr ? "✓ " : ""}{pr}</button>
                    ))}
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold">Proxy Credentials</h3>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {[["userpass", "🔑 Username & Password"], ["whitelist", "🛡️ IP Whitelist"]].map(([k, l]) => (
                      <button key={k} onClick={() => setAuth(k)} className={`h-12 rounded-lg border-2 text-sm font-extrabold ${auth === k ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10" : "border-slate-200 dark:border-white/10"}`}>{l}</button>
                    ))}
                  </div>
                  {auth === "userpass" ? (
                    <>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="text-sm font-bold">Username
                          <span className="mt-1.5 flex gap-2">
                            <input value={puser} onChange={(e) => setPuser(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))}
                              className="h-12 w-full rounded-lg border border-slate-300 px-3 font-semibold outline-none focus:border-emerald-500 dark:border-white/15 dark:bg-neutral-800" />
                            <button type="button" title="Generate random username" onClick={() => setPuser("user" + gen(6))}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-300 text-lg dark:border-white/15">🔀</button>
                          </span>
                        </label>
                        <label className="text-sm font-bold">Password
                          <span className="mt-1.5 flex gap-2">
                            <input type={showPass ? "text" : "password"} value={ppass} onChange={(e) => setPpass(e.target.value)}
                              className="h-12 w-full rounded-lg border border-slate-300 px-3 font-semibold outline-none focus:border-emerald-500 dark:border-white/15 dark:bg-neutral-800" />
                            <button type="button" title="Show password" onClick={() => setShowPass(!showPass)}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-300 text-lg dark:border-white/15">{showPass ? "🙈" : "👁️"}</button>
                            <button type="button" title="Generate random password" onClick={() => setPpass(gen(10))}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-300 text-lg dark:border-white/15">🔀</button>
                          </span>
                        </label>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">Credentials auto-generated — chaile nijer moto change kore nin. Delivery-te ei username/password-i deya hobe (supplier support na korle auto credentials asbe, My Order page-e dekhabe).</p>
                    </>
                  ) : (
                    <>
                      <label className="mt-3 block text-sm font-bold">Whitelisted IP Address
                        <input value={whitelistIp} onChange={(e) => setWhitelistIp(e.target.value)} placeholder="Enter the IP address that will connect to the proxy"
                          className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-3 font-semibold outline-none focus:border-emerald-500 dark:border-white/15 dark:bg-neutral-800" />
                      </label>
                      <p className="mt-2 text-sm text-slate-500">Only this IP will be able to connect. Make sure it&apos;s your public IP.</p>
                    </>
                  )}
                </>
              )}

              {step === 3 && (
                <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                  <div>
                    <h3 className="text-lg font-extrabold">Select Duration</h3>
                    <div className="mt-3 space-y-3">
                      {famPkgs.map((c) => {
                        const active = sel.id === c.id;
                        return (
                          <button key={c.id} onClick={() => setPkgId(c.id)}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${active ? "border-2 border-emerald-600 bg-emerald-50 dark:bg-emerald-500/10" : "border-slate-200 hover:border-emerald-300 dark:border-white/10"}`}>
                            <div>
                              <div className="font-extrabold">{active ? "✓ " : ""}{c.duration}</div>
                              <div className="text-xs text-slate-400">Instant auto-delivery</div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-extrabold">৳{c.bdt.toLocaleString()}</div>
                              <div className="text-xs text-slate-400">${c.usd}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-white/10">
                      <div className="font-extrabold">🏷️ Have a coupon?</div>
                      <div className="mt-2 flex gap-2">
                        <input placeholder="ENTER COUPON CODE" className="h-12 flex-1 rounded-lg border border-slate-300 px-3 uppercase outline-none dark:border-white/15 dark:bg-neutral-800" />
                        <button className="rounded-lg bg-slate-100 px-5 font-extrabold text-slate-500 dark:bg-white/10" onClick={() => alert("Coupon ekhon nai — price-i final")}>Apply</button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
                      <div className="font-extrabold">✨ Your Configuration</div>
                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        {[["Type", family], ["Protocol", protocol], ["Location", state], ["Country", "United States"], ["IP Change", "Free, anytime"], ["Auth", auth === "userpass" ? "Password" : "IP Whitelist"]].map(([k, v]) => (
                          <div key={k} className="rounded-[10px] bg-slate-50 p-3 dark:bg-white/5">
                            <div className="text-[11px] text-slate-400">{k}</div><div className="text-sm font-extrabold">{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-white/10">
                      <div className="text-sm text-slate-400">Direct purchase</div>
                      <div className="mt-1 flex items-start justify-between gap-3">
                        <div><div className="text-xl font-extrabold">{family} Proxy</div><div className="text-sm text-slate-500">🕐 {sel.duration} · ×{wqty}</div></div>
                        <div className="text-2xl font-extrabold">৳{(sel.bdt * wqty).toLocaleString()}</div>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-sm font-bold">Quantity</span>
                        <select value={wqty} onChange={(e) => setWqty(Number(e.target.value))} className="h-11 rounded-lg border border-slate-300 px-3 font-bold dark:border-white/15 dark:bg-neutral-800">
                          {[1,2,3,4,5,10].map((n) => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">Crypto payment — confirm holei proxy auto-delivery My Order page-e.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 dark:border-white/10 sm:px-8">
              <div className="font-semibold text-slate-600 dark:text-slate-300">
                {step === 3 ? <>Total <span className="ml-2 text-lg font-extrabold text-slate-900 dark:text-white">৳{(sel.bdt * wqty).toLocaleString()} · ${(sel.usd * wqty).toFixed(2)}</span></> : <>⚡ Selected: {family}</>}
              </div>
              <div className="flex gap-2.5">
                {step > 1 && <button onClick={() => setStep(step - 1)} className="h-[52px] rounded-lg border border-slate-300 px-6 font-extrabold dark:border-white/20">‹ Back</button>}
                <button onClick={() => setWizard(false)} className="h-[52px] rounded-lg border border-slate-300 px-6 font-extrabold dark:border-white/20">Cancel</button>
                {step < 3 ? (
                  <button onClick={() => setStep(step + 1)} className="h-[52px] rounded-lg bg-emerald-700 px-7 font-extrabold text-white hover:bg-emerald-800">{step === 1 ? "Configure ›" : "Select Plan ›"}</button>
                ) : (
                  <button onClick={() => pay(sel.usd * wqty, `${sel.family} Mobile IP ${sel.duration} ${state} x${wqty} user:${puser} [pkg:${sel.id}]`)} className="h-[52px] rounded-lg bg-emerald-700 px-7 font-extrabold text-white hover:bg-emerald-800">⚡ Activate {wqty} proxy - ${(sel.usd * wqty).toFixed(2)}</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
</main>
  );
}
