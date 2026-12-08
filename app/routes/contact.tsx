import type { Route } from "./+types/contact";
import { Clock, Mail, ShieldCheck } from "lucide-react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Contact — eSIMDealer.net Temporary Email" },
    {
      name: "description",
      content: "Contact the eSIMDealer.net team about the temporary email service.",
    },
  ];
}

export default function ContactPage() {
  return (
    <div className="pb-6 pt-4">
      <section className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          Contact
        </h1>
        <p className="mt-1 max-w-2xl text-[#5b7292] dark:text-[#9db8d4]">
          Questions about the temporary email service, a delivery problem, or an abuse report?
          Reach us at the address below and include the temporary address you were using (never
          send passwords or sensitive personal information).
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-[#f2f8fe] p-5 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]">
            <Mail className="h-8 w-8 text-[#0b6ae0]" />
            <h2 className="mt-2 font-extrabold text-[#0a2a52] dark:text-white">Email us</h2>
            <p className="mt-1 text-sm text-[#33567d] dark:text-[#cfe4fb]">
              support@esimdealer.net
            </p>
          </div>
          <div className="rounded-2xl bg-[#f2f8fe] p-5 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]">
            <Clock className="h-8 w-8 text-[#0b6ae0]" />
            <h2 className="mt-2 font-extrabold text-[#0a2a52] dark:text-white">Response time</h2>
            <p className="mt-1 text-sm text-[#33567d] dark:text-[#cfe4fb]">
              We usually reply within 1–2 business days.
            </p>
          </div>
          <div className="rounded-2xl bg-[#f2f8fe] p-5 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]">
            <ShieldCheck className="h-8 w-8 text-[#16a34a]" />
            <h2 className="mt-2 font-extrabold text-[#0a2a52] dark:text-white">Abuse reports</h2>
            <p className="mt-1 text-sm text-[#33567d] dark:text-[#cfe4fb]">
              Tell us the address and the time of the message — inboxes auto-delete after 7 days,
              so please report quickly.
            </p>
          </div>
        </div>

        <p className="mt-6 rounded-2xl bg-[#eafaf0] px-4 py-3 text-sm font-semibold text-[#12963c] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a] dark:text-[#4ade80]">
          Tip: for most problems the FAQ page has the answer — especially “Why didn't my email
          arrive?” and how Save Link works.
        </p>
      </section>
    </div>
  );
}
