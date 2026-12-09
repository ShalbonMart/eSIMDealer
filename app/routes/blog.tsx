import type { Route } from "./+types/blog";
import { Archive, Link2, ShieldCheck, Sparkles, Zap } from "lucide-react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Blog — eSIMDealer.net Temporary Email" },
    {
      name: "description",
      content:
        "Guides and tips about temporary email: how disposable inboxes work, staying private online, and getting verification codes safely.",
    },
  ];
}

const POSTS = [
  {
    icon: Sparkles,
    title: "No Sign-Up Needed: How eSIMDealer.net Works",
    date: "How it works",
    body: "You never need an account here — there is nothing you must join before the mail works. The moment you open eSIMDealer.net, a fresh @esimdealer.net address is already waiting for you: copy it, use it for a sign-up or a verification code, and mail lands in the clean inbox below within seconds. Your address is remembered in your own browser, so refreshing the page or coming back later keeps the exact same inbox — and “Save Link” gives you a private link that opens it on any other device. If you want more, a free account is tucked away in the menu: sign up there and every address you open is saved to your account, so only you can read its inbox and you can reopen it on any device, even after logging out and back in. Reading mail is just as simple: tap a message and it opens in a tidy reading view, and photos or files sent to you — a QR code, a receipt, a document — appear right there as a picture gallery or neat file cards you can view or download. And nothing disappears on a timer: your mail stays in the inbox until you delete it yourself.",
  },
  {
    icon: Zap,
    title: "What is a temporary email address?",
    date: "Getting started",
    body: "A temporary (disposable) email address is a real inbox you can use instantly — no sign-up, no password. You get a fresh @esimdealer.net address the moment you open this site, receive mail in seconds, and your mail stays in the inbox until you delete it. It is perfect for one-off sign-ups where you do not want to hand out your personal address.",
  },
  {
    icon: ShieldCheck,
    title: "Why use a disposable inbox for sign-ups?",
    date: "Privacy",
    body: "Every site you register on is another place your real email can leak, be sold, or be spammed from. Using a temporary address keeps your main inbox clean and your identity separate: if a service starts sending junk, you simply delete the address and generate a new one.",
  },
  {
    icon: Link2,
    title: "Save Link: your inbox, on any device",
    date: "Feature guide",
    body: "Your mail is stored by address, not by browser. Tap “Save Link” on the dashboard and keep the private link it copies — open it on any phone or computer and you will see the same inbox. You can also reopen an old inbox any time by typing its name into “Change Email”.",
  },
  {
    icon: Archive,
    title: "Your mail stays until you delete it",
    date: "Privacy",
    body: "There is no auto-delete here: your inbox and its attachments stay saved until you decide to remove them — delete one message from the reader, or delete the address itself to clear everything. If something matters (a licence key, a receipt, a QR code), download or copy it as well — a saved copy is always yours.",
  },
] as const;

export default function BlogPage() {
  return (
    <div className="pb-6 pt-4">
      <section className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          Blog
        </h1>
        <p className="mt-1 text-[#5b7292] dark:text-[#9db8d4]">
          Short guides about temporary email and staying private online.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {POSTS.map(({ icon: Icon, title, date, body }) => (
            <article
              key={title}
              className="rounded-2xl bg-[#f2f8fe] p-5 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]"
            >
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#0b6ae0]">
                <Icon className="h-4 w-4" /> {date}
              </p>
              <h2 className="mt-2 text-lg font-extrabold text-[#0a2a52] dark:text-white">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#33567d] dark:text-[#cfe4fb]">{body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
