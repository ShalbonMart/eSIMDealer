/**
 * Below-dashboard homepage sections (v6, 2026-12-09) — structure
 * modelled on the reference temporary-mail homepage the user supplied,
 * in eSIMDealer's own design and with fresh, truthful copy.
 *
 * Sections (homepage ONLY — rendered by home.tsx, not by /i/:token):
 *   1. How it works — 4 steps.
 *   2. Your inbox is ready — feature tiles.
 * NOT included here (later run): an IP line (only if real), an on-page
 * FAQ section, footer Navigate/Legal/Tools columns.
 *
 * Truthfulness rules kept: no auto-delete anywhere (mail stays until
 * the user deletes it), no signup or account needed — the current
 * address is remembered in the visitor's own browser.
 */
import { Accordion } from "@heroui/react";
import { FAQS } from "~/lib/faqs";
import {
  Archive,
  Clock3,
  Copy,
  EyeOff,
  History,
  Inbox,
  MailOpen,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Copy,
    title: "Prepare your address",
    body: "Your address is ready the moment this page loads — copy it, or tap Change Email for a fresh one.",
  },
  {
    icon: Send,
    title: "Send your email",
    body: "Use it anywhere you'd rather not share your real address — sign-ups, verification codes, downloads.",
  },
  {
    icon: Clock3,
    title: "Wait a few seconds",
    body: "Mail usually lands within seconds. The inbox refreshes on its own — no need to reload the page.",
  },
  {
    icon: MailOpen,
    title: "Open your email",
    body: "Tap a message to read it, including attachments and QR codes. Download anything you want to keep.",
  },
];

const FEATURES: { icon: LucideIcon; color: string; title: string; body: string }[] = [
  {
    icon: EyeOff,
    color: "text-[#0b6ae0]",
    title: "Anonymous",
    body: "No name, no sign-up. Your address works without an account, and without sharing anything about you.",
  },
  {
    icon: Sparkles,
    color: "text-[#16a34a]",
    title: "Free",
    body: "Free to use — open the page and you already have an inbox. No account needed, no password.",
  },
  {
    icon: ShieldCheck,
    color: "text-[#0b6ae0]",
    title: "Safe",
    body: "Use a fresh address for every sign-up, so your real inbox never sees the spam that follows.",
  },
  {
    icon: Inbox,
    color: "text-[#16a34a]",
    title: "Spam-free inbox",
    body: "Keep your real inbox clean — one-time codes and throwaway sign-ups go here instead.",
  },
  {
    icon: Archive,
    color: "text-[#0b6ae0]",
    title: "Mail stays saved",
    body: "No auto-delete. Your mail stays in the inbox until you decide to delete it.",
  },
  {
    icon: History,
    color: "text-[#16a34a]",
    title: "Remembered for you",
    body: "Your current address is saved in your own browser, so a refresh — or coming back tomorrow — keeps the same inbox. No account needed.",
  },
];

export function HomeSections() {
  return (
    <>
      {/* ── How it works ─────────────────────────────────────────── */}
      <section className="mt-5 rounded-[1.75rem] bg-white/90 px-6 py-7 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:px-8">
        <h2 className="text-center text-xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white sm:text-2xl">
          How do I use a temporary mail address?
        </h2>
        <p className="mt-1 text-center text-sm text-[#5b7292] dark:text-[#9db8d4] sm:text-base">
          Get started in 4 simple steps
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              className="rounded-2xl bg-[#f2f8fe] px-5 py-5 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]"
            >
              <span className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-base font-extrabold text-white shadow-md shadow-blue-500/30">
                  {i + 1}
                </span>
                <Icon className="h-6 w-6 text-[#0b6ae0]" strokeWidth={1.9} />
              </span>
              <p className="mt-3 font-extrabold text-[#0a2a52] dark:text-white">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Your inbox is ready ──────────────────────────────────── */}
      <section className="mt-5 rounded-[1.75rem] bg-white/90 px-6 py-7 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:px-8">
        <h2 className="text-center text-xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white sm:text-2xl">
          Your inbox is ready before you are
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm leading-relaxed text-[#5b7292] dark:text-[#9db8d4] sm:text-base">
          No account, no password, no waiting. An address is generated the
          moment the page loads — use it anywhere you would rather not hand
          over your real email, and messages land here within seconds.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, color, title, body }) => (
            <li
              key={title}
              className="flex gap-3 rounded-2xl bg-[#f2f8fe] px-5 py-4 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]"
            >
              <Icon className={`h-7 w-7 shrink-0 ${color}`} strokeWidth={1.9} />
              <div>
                <p className="font-extrabold text-[#0a2a52] dark:text-white">{title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm font-semibold text-[#33567d] dark:text-[#9db8d4]">
          <RefreshCw className="h-4 w-4 text-[#0b6ae0]" />
          Your address stays the same when you refresh — change it only when you want to.
        </p>
      </section>
    </>
  );
}

/**
 * Homepage FAQ section (v8.1) — same shared answers as the /faq page,
 * in an accordion card under the feature sections.
 */
export function FaqSection() {
  return (
    <section className="mx-auto mt-10 w-full max-w-4xl pb-4">
      <div className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          Frequently Asked Questions
        </h2>
        <p className="mt-1 text-center text-[#5b7292] dark:text-[#9db8d4]">
          Everything about the eSIMDealer.net temporary email service.
        </p>
        <Accordion className="mt-4" allowsMultipleExpanded>
          {FAQS.map(({ q, a }) => (
            <Accordion.Item key={q}>
              <Accordion.Heading>
                <Accordion.Trigger className="font-bold text-[#0a2a52] dark:text-white">
                  {q}
                  <Accordion.Indicator />
                </Accordion.Trigger>
              </Accordion.Heading>
              <Accordion.Panel>
                <Accordion.Body className="text-[#33567d] dark:text-[#cfe4fb]">{a}</Accordion.Body>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
