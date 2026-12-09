import type { Route } from "./+types/faq";
import { Accordion } from "@heroui/react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "FAQ — eSIMDealer.net Temporary Email" },
    {
      name: "description",
      content:
        "Frequently asked questions about the eSIMDealer.net temporary email service: how it works, how long mail is kept, private links, and attachments.",
    },
  ];
}

const FAQS = [
  {
    q: "Is eSIMDealer.net temporary email free?",
    a: "Yes — completely free. No account, no sign-up, no card. Open the homepage and your @esimdealer.net address is generated instantly.",
  },
  {
    q: "Can I send emails from my temporary address?",
    a: "No. This is a receive-only service, designed for sign-up confirmations, verification codes and other incoming mail.",
  },
  {
    q: "How long do my emails stay in the inbox?",
    a: "Your mail stays in the inbox until you delete it — there is no auto-delete. Remove single messages from the reader, or use “Clear All” to empty an inbox. Saved addresses in your account work the same way.",
  },
  {
    q: "How do I get the same inbox back later?",
    a: "Use “Save Link” on the dashboard and keep the private link — it opens the same inbox on any device. Or choose “Change Email” and type the exact same name again: mail is stored by address, not by browser.",
  },
  {
    q: "Can I choose my own email name?",
    a: "Yes. “Change Email” lets you type a custom name (letters and numbers, with . _ % + - inside) or shuffle a random USA-style name or random code. The domain is always @esimdealer.net.",
  },
  {
    q: "Do attachments work?",
    a: "Yes. Attachments (up to 8 MB each, 12 MB per message) are stored with the message and can be previewed, played and downloaded from the reader. Inline images — such as QR codes sent inside an email body — render in the message too.",
  },
  {
    q: "Is it private? Who can read my inbox?",
    a: "Anyone who knows an address can view its inbox — that is how disposable mail works — so never use it for sensitive accounts (banking, primary email recovery). For everyday sign-ups it keeps your real address hidden from the sites you register on.",
  },
  {
    q: "Why didn't my email arrive?",
    a: "Mail usually appears within a few seconds; the inbox refreshes automatically every 5 seconds. Double-check the address was typed exactly as shown (name + @esimdealer.net), and give it a minute — some senders deliver slowly.",
  },
] as const;

export default function FaqPage() {
  return (
    <div className="pb-6 pt-4">
      <section className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="mt-1 text-[#5b7292] dark:text-[#9db8d4]">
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
      </section>
    </div>
  );
}
