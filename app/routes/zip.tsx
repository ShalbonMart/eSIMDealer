import { Check, Copy, MapPin, Search } from "lucide-react";
import * as React from "react";
import type { Route } from "./+types/zip";
import { useLang } from "~/lib/i18n";
import { AREA_ROWS } from "~/lib/area-data";
import { ZIP_ROWS } from "~/lib/zip-data";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "USA ZIP Code Finder — eSIMDealer.net" },
    { property: "og:url", content: "https://esimdealer.net/zip" },
    { tagName: "link", rel: "canonical", href: "https://esimdealer.net/zip" },
  ];
}

interface Row { city: string; state: string; zips: string[]; other: string[] }
const ROWS: Row[] = ZIP_ROWS.map((r) => {
  const [city, state, geo, other] = r.split("|");
  const geoList = geo ? geo.split(",") : [];
  const otherList = other ? other.split(",") : [];
  // No geographic ZIP (small place): its ZIPs are the only option, show them.
  return { city, state, zips: geoList.length ? geoList : otherList, other: geoList.length ? otherList : [] };
});

export default function ZipPage() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const [q, setQ] = React.useState("");
  const [copied, setCopied] = React.useState("");
  const [expanded, setExpanded] = React.useState<string>("");
  const [showOther, setShowOther] = React.useState<string>("");

  const query = q.trim().toLowerCase();
  const results = React.useMemo(() => {
    if (query.length < 2) return [];
    const digits = query.replace(/\D/g, "");
    // Area code (3 digits) -> all its cities with Recommended ZIPs
    if (/^\d{3}$/.test(digits)) {
      const row = AREA_ROWS.find((r) => r.startsWith(`${digits}|`));
      if (!row) return [];
      return row.slice(4).split(";").map((cs) => {
        const [city, state] = cs.split("|");
        const found = ROWS.find((r) => r.city.toLowerCase() === city.toLowerCase() && r.state === state);
        return { city, state, zips: found?.zips ?? [], other: found?.other ?? [], area: digits };
      }).filter((r) => r.zips.length > 0);
    }
    const scored: { row: Row; score: number }[] = [];
    for (const row of ROWS) {
      const city = row.city.toLowerCase();
      let score = -1;
      if (city.startsWith(query)) score = 0;
      else if (city.includes(query)) score = 1;
      else if ([...row.zips, ...row.other].some((z) => z.startsWith(query))) score = 2;
      else if (`${city} ${row.state.toLowerCase()}`.includes(query)) score = 3;
      if (score >= 0) scored.push({ row, score });
      if (scored.length > 400) break;
    }
    return scored.sort((a, b) => a.score - b.score || a.row.city.length - b.row.city.length)
      .slice(0, 30).map((s) => ({ ...s.row, area: "" }));
  }, [query]);

  const copy = async (zip: string) => {
    try { await navigator.clipboard.writeText(zip); setCopied(zip); setTimeout(() => setCopied(""), 1500); } catch { /* ignore */ }
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-white shadow-lg shadow-blue-500/30">
          <MapPin className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          {bn ? "USA ZIP কোড খুঁজুন" : "USA ZIP Code Finder"}
        </h1>
        <p className="mt-2 text-sm font-medium text-[#33567d] dark:text-[#9db8d4]">
          {bn
            ? "শহর / এলাকার নাম, স্টেট, এরিয়া কোড বা ZIP লিখলেই সাথে সাথে ফলাফল"
            : "Type a city / area name, state, area code or ZIP — results instantly"}
        </p>
      </div>

      <div className="relative mt-8">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7d93af]" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={bn ? "যেমন: New York, Houston, 212, 10001…" : "e.g. New York, Houston, 212, 10001…"}
          className="h-14 w-full rounded-2xl bg-white pl-12 pr-4 text-lg font-semibold text-[#0a2a52] shadow-lg shadow-blue-500/10 ring-1 ring-[#d5e5f6] outline-none placeholder:text-[#9db8d4] focus:ring-2 focus:ring-[#2f8ff7] dark:bg-[#0a2038] dark:text-white dark:ring-[#1d4066]"
        />
      </div>

      {query.length >= 2 && results.length === 0 && (
        <p className="mt-8 text-center text-sm font-semibold text-[#7d93af]">
          {bn ? "কিছু পাওয়া যায়নি — বানান ঠিক করে আবার লিখুন" : "Nothing found — check the spelling and try again"}
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {results.map((r, i) => (
          <div key={`${r.city}-${r.state}-${i}`} className="rounded-2xl bg-white p-4 shadow-md shadow-blue-500/5 ring-1 ring-[#d5e5f6] dark:bg-[#0a2038] dark:ring-[#1d4066]">
            <p className="font-extrabold text-[#0a2a52] dark:text-white">
              {r.city}, {r.state}
              {r.area && <span className="ml-2 rounded-full bg-[#eef5fd] px-2 py-0.5 text-xs font-bold text-[#0b6ae0] dark:bg-[#0c2542]">({r.area})</span>}
            </p>
            <p className="mt-1 text-xs font-bold text-[#16a34a]">✓ {r.zips.length} {bn ? "Recommended ZIP (activation-safe)" : "Recommended ZIPs (activation-safe)"}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(expanded === `${r.city}-${r.state}` ? r.zips : r.zips.slice(0, 12)).map((zip) => (
                <button
                  key={zip}
                  type="button"
                  onClick={() => void copy(zip)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-3.5 py-1.5 text-sm font-extrabold tabular-nums text-white shadow-md shadow-blue-500/25 transition hover:brightness-105 active:scale-95"
                >
                  {copied === zip ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {zip}
                </button>
              ))}
              {r.zips.length > 12 && (
                <button type="button" onClick={() => setExpanded(expanded === `${r.city}-${r.state}` ? "" : `${r.city}-${r.state}`)}
                  className="rounded-full bg-[#eef5fd] px-3.5 py-1.5 text-sm font-extrabold text-[#0b6ae0] transition hover:bg-[#dcecfb] dark:bg-[#0c2542] dark:text-[#5ea9fb]">
                  {expanded === `${r.city}-${r.state}` ? (bn ? "কম দেখাও" : "Show less") : `${bn ? "সব দেখাও" : "Show all"} (${r.zips.length})`}
                </button>
              )}
            </div>
            {r.other.length > 0 && (
              <div className="mt-3 border-t border-dashed border-[#d5e5f6] pt-2.5 dark:border-[#1d4066]">
                <button type="button" onClick={() => setShowOther(showOther === `${r.city}-${r.state}` ? "" : `${r.city}-${r.state}`)}
                  className="text-xs font-bold text-[#7d93af] underline-offset-2 hover:underline">
                  {showOther === `${r.city}-${r.state}` ? (bn ? "লুকাও" : "Hide") : `${bn ? "PO Box / special ZIP দেখাও" : "Show PO Box / special ZIPs"} (${r.other.length})`} — {bn ? "activation-এ use করো না" : "do not use for activation"}
                </button>
                {showOther === `${r.city}-${r.state}` && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.other.map((zip) => (
                      <span key={zip} className="rounded-full bg-[#f1f5f9] px-2.5 py-1 text-xs font-bold tabular-nums text-[#7d93af] dark:bg-[#0c2542]">{zip}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="mt-8 text-center text-xs font-medium text-[#7d93af]">
        {bn ? "ZIP-এ ট্যাপ করলেই কপি হয়ে যাবে" : "Tap a ZIP to copy it"}
      </p>
    </main>
  );
}
