/**
 * Help hub (v37): topic cards with thumbnails — client opens only
 * the guide they need (iPhone / Android / Samsung / Wi-Fi Calling /
 * troubleshooting / emergency addresses). Each topic is its own page.
 */
import type { Route } from "./+types/help";
import * as React from "react";
import { Link } from "react-router";
import { ArrowRight, LifeBuoy, Search } from "lucide-react";
import {
  TOPIC_SLUGS,
  TopicThumb,
  WhatsAppCta,
  useHelp,
} from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "eSIM Setup Help — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Step-by-step guides: add your eSIM on iPhone, Android or Samsung, turn on Wi-Fi Calling, fix problems, and find your emergency calling address.",
    },
  ];
}

export default function HelpHubPage() {
  const { c } = useHelp();
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const topics = TOPIC_SLUGS.filter((slug) => {
    if (!q) return true;
    const t = c.topics[slug];
    return (
      slug.includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q)
    );
  });

  return (
    <div className="pb-10 pt-4">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2f8ff7] via-[#0b6ae0] to-[#084f9e] p-6 shadow-xl shadow-blue-900/20 sm:p-10">
        <span className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-[#16a34a]/20" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white ring-1 ring-white/35 backdrop-blur-sm">
            <LifeBuoy className="h-3.5 w-3.5" /> {c.chip}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {c.hubTitle}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] font-medium leading-relaxed text-[#dbeafe]">
            {c.hubSub}
          </p>
          <div className="relative mt-6 max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#7d93af]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={c.hubSearch}
              inputMode="search"
              className="min-h-12 w-full rounded-full bg-white py-3 pl-11 pr-4 text-sm font-semibold text-[#0a2a52] shadow-lg outline-none placeholder:text-[#9db8d4] focus:ring-2 focus:ring-[#2f8ff7]"
            />
          </div>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((slug) => (
          <Link
            key={slug}
            to={`/help/${slug}`}
            className="group overflow-hidden rounded-[1.75rem] bg-white/95 shadow-xl shadow-blue-900/5 ring-1 ring-white transition duration-300 hover:-translate-y-1 hover:shadow-2xl dark:bg-[#0c2542] dark:ring-[#1d4066]"
          >
            <TopicThumb slug={slug} />
            <span className="block p-5">
              <span className="flex items-center justify-between gap-2">
                <span className="text-lg font-extrabold leading-snug text-[#0a2a52] dark:text-white">
                  {c.topics[slug].title}
                </span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f2fe] text-[#0b6ae0] ring-1 ring-[#c9def5] transition group-hover:bg-[#0b6ae0] group-hover:text-white dark:bg-[#123258] dark:text-[#5ea9fb] dark:ring-[#1d4066]">
                  <ArrowRight className="h-4.5 w-4.5" />
                </span>
              </span>
              <span className="mt-1.5 block text-sm font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
                {c.topics[slug].desc}
              </span>
            </span>
          </Link>
        ))}
      </div>
      {topics.length === 0 && (
        <p className="mt-6 text-sm font-semibold text-[#5b7292] dark:text-[#9db8d4]">
          {c.hubNone}
        </p>
      )}

      <WhatsAppCta c={c} />
    </div>
  );
}
