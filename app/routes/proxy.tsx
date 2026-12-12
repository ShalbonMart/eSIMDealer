import { Globe, ShieldCheck, Zap } from "lucide-react";
import * as React from "react";
import type { Route } from "./+types/proxy";
import { useLang } from "~/lib/i18n";
import catalog from "~/lib/sp5-catalog.json";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Buy Proxy — USA ISP, IPv4, Mobile Proxy — eSIMDealer.net" },
    { property: "og:url", content: "https://esimdealer.net/proxy" },
    { tagName: "link", rel: "canonical", href: "https://esimdealer.net/proxy" },
  ];
}

const TYPES = [
  { id: "isp", en: "ISP Proxy", bn: "ISP প্রক্সি", descEn: "Real residential ISP IP — best for accounts", descBn: "আসল ISP IP — অ্যাকাউন্টের জন্য সেরা" },
  { id: "ipv4", en: "IPv4 Proxy", bn: "IPv4 প্রক্সি", descEn: "Fast datacenter IPv4, HTTP/SOCKS5", descBn: "দ্রুত IPv4, HTTP/SOCKS5" },
  { id: "mobile", en: "Mobile Proxy", bn: "মোবাইল প্রক্সি", descEn: "Real mobile carrier IP", descBn: "আসল মোবাইল ক্যারিয়ার IP" },
  { id: "ipv6", en: "IPv6 Proxy", bn: "IPv6 প্রক্সি", descEn: "Budget IPv6 proxy", descBn: "সাশ্রয়ী IPv6 প্রক্সি" },
] as const;

interface Ref { countries: { id: string; name: string }[]; periods: { id: string; name: string }[] }

export default function ProxyPage() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const [type, setType] = React.useState<string>("isp");
  const [ref, setRef] = React.useState<Ref | null>(null);
  const [country, setCountry] = React.useState("USA");
  const [period, setPeriod] = React.useState("1m");
  const [qty, setQty] = React.useState(1);
  const [price, setPrice] = React.useState<{ usd: number; bdt: number } | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [family, setFamily] = React.useState("Silver");
  const families = ["Silver","Golden","Nitro","Turbo","Injection","Turbo Injection"];
  const famDesc: Record<string,[string,string]> = {
    Silver:["Budget mobile IP, weekly/monthly","সাশ্রয়ী মোবাইল IP, সাপ্তাহিক/মাসিক"],
    Golden:["Most popular, choose state, HTTP+SOCKS5","সবচেয়ে জনপ্রিয়, state বেছে নিন, HTTP+SOCKS5"],
    Nitro:["Lowest price mobile IP","সবচেয়ে কম দামের মোবাইল IP"],
    Turbo:["Fastest 5G mobile IP","সবচেয়ে দ্রুত 5G মোবাইল IP"],
    Injection:["IP-auth, no password needed","IP-auth, পাসওয়ার্ড লাগে না"],
    "Turbo Injection":["Fastest 5G, IP-auth","দ্রুত 5G, IP-auth"],
  };

  React.useEffect(() => {
    setRef(null);
    fetch(`/api/proxy?type=${type}`).then((r) => r.json()).then((d: Ref) => {
      setRef(d);
      if (!d.countries.some((c) => c.id === country)) setCountry(d.countries[0]?.id ?? "USA");
    }).catch(() => setRef({ countries: [], periods: [] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  React.useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      fetch("/api/proxy", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, countryId: country, periodId: period, quantity: qty }),
      }).then((r) => r.json()).then((d) => {
        setPrice(d.priceUSD ? { usd: d.priceUSD, bdt: d.priceBDT } : null);
      }).catch(() => setPrice(null)).finally(() => setLoading(false));
    }, 350);
    return () => clearTimeout(t);
  }, [type, country, period, qty]);

  const typeName = TYPES.find((t) => t.id === type)?.en ?? type;
  const countryName = ref?.countries.find((c) => c.id === country)?.name ?? country;
  const periodName = ref?.periods.find((p) => p.id === period)?.name ?? period;
  const orderText = encodeURIComponent(
    `Hello! I want to buy proxy:\nType: ${typeName}\nCountry: ${countryName}\nPeriod: ${periodName}\nQuantity: ${qty}\nPrice: ${price ? `৳${price.bdt} (≈$${price.usd})` : ""}`,
  );

  const selectCls = "w-full rounded-xl border border-default-200 bg-content1 px-3 py-2.5 text-sm outline-none focus:border-primary";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">{bn ? "প্রক্সি কিনুন" : "Buy Proxy"}</h1>
        <p className="mt-2 text-sm text-default-500">
          {bn ? "USA ISP, IPv4 ও মোবাইল প্রক্সি — পেমেন্টের পর সাথে সাথে ডেলিভারি" : "USA ISP, IPv4 & Mobile proxies — instant delivery after payment"}
        </p>
      </div>

      <div className="mb-5 rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-white p-5 dark:from-amber-950/40 dark:to-content1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-lg font-bold">🥈 Silver Mobile IP — 30 Days</div>
            <div className="mt-1 text-sm text-default-500">
              {bn ? "আসল T-Mobile 5G IP · HTTP + SOCKS5 · 15GB/day · লোকেশন পরিবর্তন ফ্রি" : "Real T-Mobile 5G IP · HTTP + SOCKS5 · 15GB/day · Free location change"}
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">৳2,000</div>
            <div className="text-xs text-default-500"><s>৳2,250</s> {bn ? "ওয়েবসাইট অফার" : "website offer"}</div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={`https://wa.me/8801337407497?text=${encodeURIComponent("Hello! I want Silver Mobile IP 30 days - ৳2000 (website offer)")}`}
            target="_blank" rel="noreferrer"
            className="rounded-xl bg-[#25D366] px-5 py-2.5 font-semibold text-white transition hover:opacity-90">
            {bn ? "WhatsApp-এ কিনুন" : "Buy on WhatsApp"}
          </a>
          <button onClick={async () => {
              const r = await fetch("/api/pay", { method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amountUSD: 16.67, description: "Silver Mobile IP 30 days" }) });
              const d = await r.json().catch(() => ({}));
              if (d.invoiceUrl) window.location.href = d.invoiceUrl;
              else alert(d.error ?? "Crypto payment unavailable right now. Please use WhatsApp.");
            }}
            className="rounded-xl bg-[#f59e0b] px-5 py-2.5 font-semibold text-white transition hover:opacity-90">
            {bn ? "ক্রিপ্টো দিয়ে কিনুন" : "Buy with Crypto"}
          </button>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="mb-1 text-xl font-bold">{bn ? "মোবাইল IP প্যাকেজ (সবগুলো)" : "Mobile IP Packages (All)"}</h2>
        <p className="mb-4 text-sm text-default-500">{bn ? "Payment-এর সাথে সাথে auto-delivery · IP/State change ফ্রি · HTTP + SOCKS5" : "Instant auto-delivery after payment · Free IP/state change · HTTP + SOCKS5"}</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {families.map((f) => (
            <button key={f} onClick={() => setFamily(f)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${family===f ? "bg-primary text-white" : "bg-default-100 hover:bg-default-200"}`}>
              {f}
            </button>
          ))}
        </div>
        <p className="mb-3 text-sm text-default-500">{bn ? famDesc[family][1] : famDesc[family][0]}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {catalog.filter((c) => c.family === family).map((c) => (
            <div key={c.id} className="rounded-2xl border border-default-200 bg-content1 p-4 transition hover:border-primary hover:shadow-lg">
              <div className="font-bold">{c.family} · {c.duration}</div>
              <div className="mt-2 text-2xl font-bold">৳{c.bdt.toLocaleString()}</div>
              <div className="text-xs text-default-500">≈ ${c.usd}</div>
              <div className="mt-3 flex flex-col gap-2">
                <button className="rounded-xl bg-[#f59e0b] px-3 py-2 text-sm font-semibold text-white hover:opacity-90"
                  onClick={async () => {
                    const r = await fetch("/api/pay", { method:"POST", headers:{"Content-Type":"application/json"},
                      body: JSON.stringify({ amountUSD: c.usd, description: `${c.family} Mobile IP ${c.duration} [pkg:${c.id}]` }) });
                    const d = await r.json().catch(()=>({}));
                    if (d.invoiceUrl) window.location.href = d.invoiceUrl;
                    else alert(d.error ?? "Crypto unavailable, use WhatsApp");
                  }}>
                  {bn ? "ক্রিপ্টোতে কিনুন" : "Buy with Crypto"}
                </button>
                <a className="rounded-xl bg-[#25D366] px-3 py-2 text-center text-sm font-semibold text-white hover:opacity-90"
                  target="_blank" rel="noreferrer"
                  href={`https://wa.me/8801337407497?text=${encodeURIComponent(`Hello! I want ${c.family} Mobile IP ${c.duration} - ৳${c.bdt}`)}`}>
                  WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <h2 className="mb-4 text-xl font-bold">{bn ? "ISP / IPv4 / IPv6 প্রক্সি" : "ISP / IPv4 / IPv6 Proxy"}</h2>
      <div className="grid grid-cols-2 gap-3">
        {TYPES.map((t) => (
          <button key={t.id} onClick={() => setType(t.id)}
            className={`rounded-2xl border p-4 text-left transition ${type === t.id ? "border-primary bg-primary/10" : "border-default-200 bg-content1 hover:border-primary/50"}`}>
            <Globe className="mb-2 h-5 w-5 text-primary" />
            <div className="font-semibold">{bn ? t.bn : t.en}</div>
            <div className="mt-1 text-xs text-default-500">{bn ? t.descBn : t.descEn}</div>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 rounded-2xl border border-default-200 bg-content1 p-5 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-default-500">{bn ? "দেশ" : "Country"}</span>
          <select className={selectCls} value={country} onChange={(e) => setCountry(e.target.value)}>
            {(ref?.countries ?? [{ id: "USA", name: "USA" }]).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-default-500">{bn ? "মেয়াদ" : "Period"}</span>
          <select className={selectCls} value={period} onChange={(e) => setPeriod(e.target.value)}>
            {(ref?.periods ?? [{ id: "1m", name: "1 month" }]).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-default-500">{bn ? "পরিমাণ" : "Quantity"}</span>
          <input type="number" min={1} max={100} className={selectCls} value={qty}
            onChange={(e) => setQty(Math.min(100, Math.max(1, Number(e.target.value) || 1)))} />
        </label>
      </div>

      <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-default-200 bg-content1 p-5">
        <div className="text-center">
          <div className="text-xs text-default-500">{bn ? "মোট দাম" : "Total price"}</div>
          <div className="text-3xl font-bold">
            {loading ? "…" : price ? `৳${price.bdt.toLocaleString()}` : "—"}
          </div>
          {price && !loading && <div className="text-sm text-default-500">≈ ${price.usd.toFixed(2)} USD</div>}
        </div>
        <a href={`https://wa.me/8801337407497?text=${orderText}`} target="_blank" rel="noreferrer"
          className="w-full rounded-xl bg-[#25D366] px-6 py-3 text-center font-semibold text-white transition hover:opacity-90 sm:w-auto">
          {bn ? "WhatsApp-এ অর্ডার করুন" : "Order on WhatsApp"}
        </a>
        <button disabled={!price}
          onClick={async () => {
            if (!price) return;
            const r = await fetch("/api/pay", { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ amountUSD: price.usd, description: `Proxy ${typeName} ${countryName} ${periodName} x${qty}` }) });
            const d = await r.json().catch(() => ({}));
            if (d.invoiceUrl) window.location.href = d.invoiceUrl;
            else alert(d.error ?? "Crypto payment unavailable right now. Please use WhatsApp.");
          }}
          className="w-full rounded-xl bg-[#f59e0b] px-6 py-3 text-center font-semibold text-white transition hover:opacity-90 disabled:opacity-50 sm:w-auto">
          {bn ? "ক্রিপ্টো দিয়ে পেমেন্ট (USDT/BTC)" : "Pay with Crypto (USDT/BTC)"}
        </button>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-default-500">
          <span className="inline-flex items-center gap-1"><Zap className="h-3.5 w-3.5" />{bn ? "সাথে সাথে ডেলিভারি" : "Instant delivery"}</span>
          <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />{bn ? "HTTP / SOCKS5 সাপোর্ট" : "HTTP / SOCKS5 supported"}</span>
        </div>
      </div>
    </main>
  );
}
