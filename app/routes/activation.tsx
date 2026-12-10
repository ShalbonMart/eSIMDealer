import type { Route } from "./+types/activation";
import * as React from "react";
import { Chip } from "@heroui/react";
import {
  Mail, MessageCircle, NotebookPen, Phone, ShieldCheck, Smartphone, User, Zap,
} from "lucide-react";
import { useNavigate } from "react-router";
import { SHOP_PRODUCTS, formatBDT } from "~/lib/products";
import { ACTIVATION_ORDER_KEY, type ActivationOrder } from "~/lib/activation";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "eSIM Activation — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Activate your T-Mobile, AT&T, Lycamobile, Utel, Wireless or Gen Mobile eSIM — fill in the activation form, confirm on WhatsApp, and get your QR code by email.",
    },
  ];
}

/** eSIM products only — the BTC payment product is not an activation. */
const ESIM_PRODUCTS = SHOP_PRODUCTS.filter((p) => p.id !== "mega-btc-eth");

const inputClass =
  "min-h-11 w-full rounded-xl bg-white px-4 py-3 text-[15px] font-medium text-[#0a2a52] ring-1 ring-[#c9def5] outline-none transition placeholder:text-[#7d93af] focus:ring-2 focus:ring-[#1b7ef5] dark:bg-[#0a2038] dark:text-white dark:ring-[#1d4066]";

function Field({
  label, icon: Icon, children, hint,
}: {
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
        <Icon className="h-4 w-4" /> {label}
      </span>
      {children}
      {hint ? (
        <span className="mt-1.5 block text-xs font-medium text-[#7d93af] dark:text-[#7d9cbd]">{hint}</span>
      ) : null}
    </label>
  );
}

export default function ActivationPage() {
  const navigate = useNavigate();
  const [form, setForm] = React.useState({
    productId: ESIM_PRODUCTS[0]?.id ?? "",
    name: "",
    email: "",
    whatsapp: "",
    currentNumber: "",
    device: "",
    note: "",
  });
  const [error, setError] = React.useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.productId) return setError("Please choose an eSIM product.");
    if (form.name.trim().length < 2) return setError("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError("Please enter a valid email — your eSIM QR code is delivered there.");
    }
    if (form.whatsapp.replace(/\D/g, "").length < 7) {
      return setError("Please enter your WhatsApp number so we can reach you about the order.");
    }
    setError(null);
    const order: ActivationOrder = {
      productId: form.productId,
      name: form.name.trim(),
      email: form.email.trim(),
      whatsapp: form.whatsapp.trim(),
      currentNumber: form.currentNumber.trim() || undefined,
      device: form.device.trim() || undefined,
      note: form.note.trim() || undefined,
    };
    try {
      sessionStorage.setItem(ACTIVATION_ORDER_KEY, JSON.stringify(order));
    } catch {
      /* storage unavailable — checkout will ask to refill the form */
    }
    navigate("/checkout");
  }

  return (
    <div className="mx-auto w-full max-w-2xl pb-10 pt-4">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2f8ff7] via-[#0b6ae0] to-[#084f9e] p-6 shadow-xl shadow-blue-900/20 sm:p-8">
        <Chip className="bg-white/15 font-bold text-white ring-1 ring-white/30" size="sm">
          eSIM Activation
        </Chip>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Activate your eSIM
        </h1>
        <p className="mt-2 max-w-md text-[15px] font-medium leading-relaxed text-[#dbeafe]">
          Fill in the form with your details — then confirm the order on the checkout page and
          your eSIM QR code is delivered to your email after payment.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25">
            <Zap className="h-3.5 w-3.5" /> Fast activation
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25">
            <ShieldCheck className="h-3.5 w-3.5" /> New activation numbers
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25">
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp support
          </span>
        </div>
      </section>

      <section className="mt-5 rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Choose your eSIM" icon={Smartphone}>
            <select className={inputClass} value={form.productId} onChange={set("productId")}>
              {ESIM_PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatBDT(p.price)}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Full name" icon={User}>
            <input
              className={inputClass}
              placeholder="Your full name"
              value={form.name}
              onChange={set("name")}
              autoComplete="name"
            />
          </Field>

          <Field
            label="Email for QR delivery"
            icon={Mail}
            hint="Your eSIM QR code is sent to this email. Tip: you can use a free @esimdealer.net address from our homepage."
          >
            <input
              className={inputClass}
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set("email")}
              autoComplete="email"
            />
          </Field>

          <Field label="WhatsApp number" icon={MessageCircle}>
            <input
              className={inputClass}
              type="tel"
              placeholder="+880 1XXX-XXXXXX"
              value={form.whatsapp}
              onChange={set("whatsapp")}
              autoComplete="tel"
            />
          </Field>

          <Field label="Current number (optional)" icon={Phone} hint="Only if you want to keep / transfer your existing number.">
            <input
              className={inputClass}
              type="tel"
              placeholder="Your current mobile number"
              value={form.currentNumber}
              onChange={set("currentNumber")}
            />
          </Field>

          <Field label="Device model (optional)" icon={Smartphone} hint="For example: iPhone 15 Pro, Samsung S24 — helps us check eSIM compatibility.">
            <input
              className={inputClass}
              placeholder="Your phone model"
              value={form.device}
              onChange={set("device")}
            />
          </Field>

          <Field label="Note (optional)" icon={NotebookPen}>
            <textarea
              className={`${inputClass} min-h-24 resize-y`}
              placeholder="Anything else we should know?"
              value={form.note}
              onChange={set("note")}
            />
          </Field>

          {error ? (
            <div className="rounded-xl bg-[#fff1f1] px-4 py-3 text-sm font-semibold text-[#a11b1b] ring-1 ring-[#f3c2c2] dark:bg-[#3a1414] dark:text-[#fca5a5] dark:ring-[#5c2626]">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            className="min-h-12 w-full rounded-full bg-gradient-to-b from-[#2bcf5f] to-[#16a34a] text-base font-bold text-white shadow-lg shadow-green-500/30 transition hover:brightness-105 active:scale-[0.99]"
          >
            Continue to checkout →
          </button>
          <p className="text-center text-xs font-medium text-[#7d93af] dark:text-[#7d9cbd]">
            No payment is taken yet — you confirm the order and pay on the next step.
          </p>
        </form>
      </section>
    </div>
  );
}
