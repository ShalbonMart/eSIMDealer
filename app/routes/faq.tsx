import type { Route } from "./+types/faq";
import { Accordion } from "@heroui/react";
import { FAQS } from "~/lib/faqs";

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
