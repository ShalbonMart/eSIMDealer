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
  const [selPkg, setSelPkg] = React.useState<string>("");
  const [selState, setSelState] = React.useState("Florida");
  const states = ["Florida","California","New York","Texas","Illinois","Georgia","Arizona","Nevada","New Jersey","Washington","Colorado","Massachusetts","Pennsylvania"];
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
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">{bn ? "প্রক্সি কিনুন" : "Buy Proxy"}</h1>
        <p className="mt-2 text-sm text-default-500">
          {bn ? "USA ISP, IPv4 ও মোবাইল প্রক্সি — পেমেন্টের পর সাথে সাথে ডেলিভারি" : "USA ISP, IPv4 & Mobile proxies — instant delivery after payment"}
        </p>
      </div>

      <div className="relative mb-8 overflow-hidden rounded-3xl bg-[#020b1f] p-6 text-white shadow-2xl ring-1 ring-cyan-400/30 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-24 h-40 w-40 rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="text-4xl font-extrabold leading-tight sm:text-5xl">Buy <span className="text-green-400">USA</span> Proxy</div>
            <p className="mt-3 text-base text-slate-200 sm:text-lg">
              USA ISP, IPv4 &amp; Mobile proxies —<br />
              <span className="text-cyan-300">instant delivery after payment.</span>
            </p>
            <div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold">
              <span className="inline-flex items-center gap-2"><Zap className="h-5 w-5 text-green-400" />{bn?"সাথে সাথে ডেলিভারি":"Instant Delivery"}</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-green-400" />{bn?"নিরাপদ পেমেন্ট":"Secure Payment"}</span>
              <span className="inline-flex items-center gap-2"><Globe className="h-5 w-5 text-green-400" />24/7 Support</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {catalog.filter((c)=>c.family==="Silver").map((c)=>(
              <div key={c.id} className="relative rounded-2xl bg-white/5 p-4 text-center ring-1 ring-cyan-300/40 backdrop-blur">
                {c.duration==="7 Days" && <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-green-500 px-3 py-0.5 text-xs font-bold">Most Popular</div>}
                <div className="mt-1 font-bold">Silver {c.duration}</div>
                <div className="mt-2 text-3xl font-extrabold text-green-400">৳{c.bdt.toLocaleString()}</div>
                <div className="text-sm text-slate-300">≈ ${c.usd}</div>
                <button className="mt-3 w-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-2 text-sm font-bold hover:brightness-110"
                  onClick={async()=>{
                    const r=await fetch("/api/pay",{method:"POST",headers:{"Content-Type":"application/json"},
                      body:JSON.stringify({amountUSD:c.usd,description:`Silver Mobile IP ${c.duration} [pkg:${c.id}]`})});
                    const d=await r.json().catch(()=>({}));
                    if(d.invoiceUrl) window.location.href=d.invoiceUrl; else alert(d.error??"Crypto unavailable right now");
                  }}>
                  {bn?"ক্রিপ্টোতে কিনুন":"Buy with Crypto"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        {[
          [bn?"আসল মোবাইল IP":"Real Mobile IPs", bn?"T-Mobile · AT&T · Verizon":"T-Mobile · AT&T · Verizon"],
          [bn?"১৩+ State":"13+ States", bn?"State বেছে নিন, ফ্রি change":"Pick state, free change"],
          [bn?"সাথে সাথে":"Instant", bn?"Payment-এর পরেই delivery":"Delivery right after payment"],
          ["15GB/day", bn?"GB meter নেই":"No per-GB meter"],
        ].map(([a,b])=>(
          <div key={a} className="rounded-3xl border border-default-200 bg-content1 p-4 shadow-sm">
            <div className="font-extrabold text-primary">{a}</div>
            <div className="mt-1 text-xs text-default-500">{b}</div>
          </div>
        ))}
      </div>

      <div className="mb-8 rounded-3xl border border-default-200 bg-content1 p-5 sm:p-6">
        <h2 className="text-xl font-bold">{bn?"কী কাজে লাগবে?":"What do you need it for?"}</h2>
        <p className="mt-1 text-sm text-default-500">{bn?"একটা বেছে নিন, সঠিক plan দেখিয়ে দিচ্ছি।":"Tap one and we will point to the plan that fits."}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            [bn?"সস্তায় শুরু":"Cheapest start","Nitro"],
            [bn?"State বেছে IP":"Choose state IP","Golden"],
            [bn?"সবচেয়ে দ্রুত 5G":"Fastest 5G","Turbo"],
            [bn?"মাসিক ব্যবহার":"Monthly use","Silver"],
            [bn?"Password ছাড়া":"No password","Injection"],
          ].map(([label,f])=>(
            <button key={f} onClick={()=>{setFamily(f);document.getElementById("mobile-packages")?.scrollIntoView({behavior:"smooth"});}}
              className="rounded-full bg-default-100 px-4 py-2 text-sm font-semibold transition hover:bg-primary hover:text-white">
              {label} → {f}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-red-50 p-4 text-sm dark:bg-red-950/30">
            <div className="font-bold text-red-600">{bn?"অন্যরা":"Others"}</div>
            <p className="mt-1 text-default-600 dark:text-default-400">{bn?"প্রতি GB $8–$15, কয়েক ঘণ্টায় শেষ।":"Pay $8–$15 per GB, runs out in hours."}</p>
          </div>
          <div className="rounded-2xl bg-green-50 p-4 text-sm dark:bg-green-950/30">
            <div className="font-bold text-green-600">eSIMDealer Proxy</div>
            <p className="mt-1 text-default-600 dark:text-default-400">{bn?"সময় অনুযায়ী দাম, GB meter নেই (15GB/day fair use)।":"Pay by time, no per-GB meter (15GB/day fair use)."}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-default-500">
          {bn?"Protocol: Golden/Silver/Turbo = HTTP + SOCKS5 · Injection = HTTP only (IP-auth) · Nitro = SOCKS5"
              :"Protocols: Golden/Silver/Turbo = HTTP + SOCKS5 · Injection = HTTP only (IP-auth) · Nitro = SOCKS5"}
        </p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {id:"isp",icon:"🏠",en:"ISP Proxy",bn:"ISP প্রক্সি",dEn:"Real Residential ISP IP",dBn:"আসল Residential ISP IP",color:"border-blue-400/50 text-blue-500"},
          {id:"ipv4",icon:"🗄️",en:"IPv4 Proxy",bn:"IPv4 প্রক্সি",dEn:"Fast Datacenter IPv4",dBn:"দ্রুত Datacenter IPv4",color:"border-green-400/50 text-green-500"},
          {id:"mobile",icon:"📡",en:"Mobile Proxy",bn:"মোবাইল প্রক্সি",dEn:"Real Mobile Carrier IP",dBn:"আসল মোবাইল ক্যারিয়ার IP",color:"border-violet-400/50 text-violet-500"},
          {id:"ipv6",icon:"💠",en:"IPv6 Proxy",bn:"IPv6 প্রক্সি",dEn:"Budget IPv6 Proxy",dBn:"সাশ্রয়ী IPv6 প্রক্সি",color:"border-cyan-400/50 text-cyan-500"},
        ].map((c)=>(
          <div key={c.id} className={`rounded-3xl border bg-[#04122e] p-5 text-white shadow-lg ${c.color}`}>
            <div className="text-4xl">{c.icon}</div>
            <div className="mt-3 text-lg font-extrabold text-white">{bn?c.bn:c.en}</div>
            <div className="mt-1 text-sm text-slate-300">{bn?c.dBn:c.dEn}</div>
            <button className={`mt-4 rounded-full border px-4 py-1.5 text-sm font-bold transition hover:bg-white/10 ${c.color}`}
              onClick={()=>{
                if(c.id==="mobile"){document.getElementById("mobile-packages")?.scrollIntoView({behavior:"smooth"});}
                else{setType(c.id);document.getElementById("order-proxy")?.scrollIntoView({behavior:"smooth"});}
              }}>
              Shop Now →
            </button>
          </div>
        ))}
      </div>

      <div className="mb-8 overflow-hidden rounded-3xl bg-[#020b1f] p-5 text-white shadow-2xl ring-1 ring-cyan-400/30 sm:p-6">
        <h2 className="text-xl font-extrabold">{bn?"IP কিনুন — ৩ ধাপে":"Buy IP — in 3 steps"}</h2>
        <div className="mt-4 grid gap-5 lg:grid-cols-3">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-cyan-300">1. {bn?"Plan বেছে নিন":"Pick plan"}</div>
            <div className="flex flex-wrap gap-2">
              {families.map((f)=>(
                <button key={f} onClick={()=>{setFamily(f);setSelPkg("");}}
                  className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${family===f?"bg-green-500 text-white":"bg-white/10 hover:bg-white/20"}`}>{f}</button>
              ))}
            </div>
            <div className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-cyan-300">2. {bn?"মেয়াদ":"Duration"}</div>
            <div className="flex flex-wrap gap-2">
              {catalog.filter((c)=>c.family===family).map((c)=>(
                <button key={c.id} onClick={()=>setSelPkg(c.id)}
                  className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${(selPkg||catalog.find((x)=>x.family===family)?.id)===c.id?"bg-cyan-500 text-white":"bg-white/10 hover:bg-white/20"}`}>{c.duration}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-cyan-300">3. {bn?"State বেছে নিন":"Pick state"}</div>
            <div className="flex flex-wrap gap-2">
              {states.map((st)=>(
                <button key={st} onClick={()=>setSelState(st)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${selState===st?"bg-green-500 text-white":"bg-white/10 hover:bg-white/20"}`}>{st}</button>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-400">{bn?"Delivery-r পর My Order page থেকে state change ফ্রি।":"Free state change after delivery from My Order page."}</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/15">
            {(()=>{ const c=catalog.find((x)=>x.id===selPkg) ?? catalog.find((x)=>x.family===family); if(!c) return null; return (<>
              <div className="text-sm text-slate-300">{c.family} · {c.duration} · {selState}</div>
              <div className="mt-2 text-4xl font-extrabold text-green-400">৳{c.bdt.toLocaleString()}</div>
              <div className="text-sm text-slate-300">≈ ${c.usd} · {bn?"সাথে সাথে delivery":"instant delivery"}</div>
              <button className="mt-4 w-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-5 py-3 font-extrabold text-white transition hover:brightness-110"
                onClick={async()=>{
                  const r=await fetch("/api/pay",{method:"POST",headers:{"Content-Type":"application/json"},
                    body:JSON.stringify({amountUSD:c.usd,description:`${c.family} Mobile IP ${c.duration} ${selState} [pkg:${c.id}]`})});
                  const d=await r.json().catch(()=>({}));
                  if(d.invoiceUrl) window.location.href=d.invoiceUrl; else alert(d.error??"Crypto unavailable right now");
                }}>
                {bn?"ক্রিপ্টো দিয়ে কিনুন":"Buy with Crypto"} →
              </button>
            </>); })()}
          </div>
        </div>
      </div>

      <div className="mb-8" id="mobile-packages">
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
                    else alert(d.error ?? "Crypto unavailable right now");
                  }}>
                  {bn ? "ক্রিপ্টোতে কিনুন" : "Buy with Crypto"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <h2 id="order-proxy" className="mb-4 scroll-mt-24 text-xl font-bold">{bn ? "ISP / IPv4 / IPv6 প্রক্সি" : "ISP / IPv4 / IPv6 Proxy"}</h2>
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
        <button disabled={!price}
          onClick={async () => {
            if (!price) return;
            const r = await fetch("/api/pay", { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ amountUSD: price.usd, description: `Proxy ${typeName} ${countryName} ${periodName} x${qty}` }) });
            const d = await r.json().catch(() => ({}));
            if (d.invoiceUrl) window.location.href = d.invoiceUrl;
            else alert(d.error ?? "Crypto payment unavailable right now.");
          }}
          className="w-full rounded-xl bg-[#f59e0b] px-6 py-3 text-center font-semibold text-white transition hover:opacity-90 disabled:opacity-50 sm:w-auto">
          {bn ? "ক্রিপ্টো দিয়ে পেমেন্ট (USDT/BTC)" : "Pay with Crypto (USDT/BTC)"}
        </button>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-default-500">
          <span className="inline-flex items-center gap-1"><Zap className="h-3.5 w-3.5" />{bn ? "সাথে সাথে ডেলিভারি" : "Instant delivery"}</span>
          <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />{bn ? "HTTP / SOCKS5 সাপোর্ট" : "HTTP / SOCKS5 supported"}</span>
        </div>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          [bn?"১. প্যাকেজ বেছে নিন":"1. Choose a package", bn?"Silver, Golden, Nitro — মেয়াদ অনুযায়ী বেছে Crypto দিয়ে pay করুন।":"Pick Silver, Golden or Nitro and pay with Crypto."],
          [bn?"২. সাথে সাথে IP পাবেন":"2. Get IP instantly", bn?"Payment confirm হলেই My Proxy পেজে IP:Port, User, Pass দেখাবে।":"After payment, IP:Port, user & pass appear on your My Proxy page."],
          [bn?"৩. IP/State change করুন":"3. Change IP/State", bn?"My Proxy পেজ থেকে যেকোনো সময় ফ্রি IP ও state change করুন।":"Change IP and state free anytime from My Proxy page."],
        ].map(([t,d])=>(
          <div key={t} className="rounded-2xl border border-default-200 bg-content1 p-5">
            <div className="font-bold">{t}</div><p className="mt-1 text-sm text-default-500">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-default-200 bg-content1 p-5">
        <h2 className="mb-3 text-lg font-bold">{bn?"সাধারণ প্রশ্ন":"FAQ"}</h2>
        {[
          [bn?"কোন carrier-এর IP?":"Which carriers?", bn?"T-Mobile, AT&T, Verizon — আসল মোবাইল নেটওয়ার্ক।":"T-Mobile, AT&T, Verizon — real mobile networks."],
          [bn?"HTTP নাকি SOCKS5?":"HTTP or SOCKS5?", bn?"দুটোই পাবেন, আলাদা port দেওয়া থাকে।":"Both included, separate ports."],
          [bn?"State change করা যাবে?":"Can I change state?", bn?"হ্যাঁ, My Proxy পেজ থেকে ফ্রি।":"Yes, free from My Proxy page."],
          [bn?"Renew করা যাবে?":"Can I renew?", bn?"হ্যাঁ, মেয়াদ শেষের আগে renew করলে একই IP থাকবে।":"Yes, renew before expiry to keep the same IP."],
        ].map(([q,a])=>(
          <div key={q} className="border-t border-default-100 py-3 first:border-0">
            <div className="font-semibold">{q}</div><p className="text-sm text-default-500">{a}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 overflow-hidden rounded-3xl bg-[#020b1f] p-6 text-center text-white shadow-2xl ring-1 ring-cyan-400/30 sm:p-8">
        <div className="text-2xl font-extrabold sm:text-3xl">{bn?"এখনই IP নিন":"Get Your IP Now"}</div>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">{bn?"Plan বেছে Crypto দিয়ে pay করুন, সাথে সাথে delivery পাবেন।":"Pick a plan, pay with Crypto, get instant delivery."}</p>
        <button onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}
          className="mt-5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-3 font-extrabold text-white transition hover:brightness-110">
          {bn?"শুরু করুন":"Get Started"} →
        </button>
      </div>
    </main>
  );
}
