import type { Route } from "./+types/activation";
import * as React from "react";
import { Chip } from "@heroui/react";
import {
  Barcode, Hash, KeyRound, Mail, MapPin, MessageCircle, Phone, ShieldCheck, Smartphone, User, Zap,
} from "lucide-react";
import { useNavigate } from "react-router";
import { SHOP_PRODUCTS, formatBDT } from "~/lib/products";
import { ACTIVATION_ORDER_KEY, type ActivationOrder } from "~/lib/activation";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "eSIM Activation & Renewal — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Activate a new T-Mobile, AT&T, Lycamobile, Utel, Wireless or Gen Mobile eSIM, or renew your existing number for 1 more month — fill in the form, then confirm on WhatsApp.",
    },
  ];
}

/** eSIM products only — the BTC payment product is not an activation. */
const ESIM_PRODUCTS = SHOP_PRODUCTS.filter((p) => p.id !== "mega-btc-eth");

/** Carrier brand tiles (gradient banners, shown above the form). */
const BRANDS = [
  { name: "T-Mobile", sub: "USA eSIM", gradient: "from-[#f43f8e] via-[#e20074] to-[#a50057]" },
  { name: "AT&T", sub: "USA eSIM", gradient: "from-[#38b6e3] via-[#0096d6] to-[#00579b]" },
  { name: "Lycamobile", sub: "USA eSIM", gradient: "from-[#f0564a] via-[#d92323] to-[#8f1212]" },
  { name: "Utel", sub: "QR eSIM", gradient: "from-[#2dd4bf] via-[#0d9488] to-[#065f46]" },
  { name: "Wireless", sub: "USA eSIM", gradient: "from-[#818cf8] via-[#6366f1] to-[#3730a3]" },
  { name: "Gen Mobile", sub: "USA eSIM", gradient: "from-[#fda040] via-[#f97316] to-[#c2410c]" },
] as const;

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

const digitsOnly = (v: string) => v.replace(/\D/g, "");

export default function ActivationPage() {
  const navigate = useNavigate();
  const [form, setForm] = React.useState({
    productId: ESIM_PRODUCTS[0]?.id ?? "",
    firstName: "",
    lastName: "",
    imei: "",
    eid: "",
    areaCode: "",
    zipCode: "",
    whatsapp: "",
    number: "",
    pin: "",
    email: "",
  });
  const [agree, setAgree] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const product = ESIM_PRODUCTS.find((p) => p.id === form.productId);
  const isRenewal = Boolean(product?.renewal);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return setError("Please choose a product.");

    let order: ActivationOrder;
    if (isRenewal) {
      if (digitsOnly(form.number).length < 7) {
        return setError("Please enter the number you want to renew.");
      }
      if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return setError("The email looks incorrect — please check it or leave it empty.");
      }
      order = {
        productId: product.id,
        kind: "renewal",
        number: form.number.trim(),
        pin: form.pin.trim() || undefined,
        email: form.email.trim() || undefined,
      };
    } else {
      if (form.firstName.trim().length < 1) return setError("Please enter your first name.");
      if (form.lastName.trim().length < 1) return setError("Please enter your last name.");
      if (digitsOnly(form.imei).length !== 15) {
        return setError("Please enter the correct 15-digit IMEI of your phone (dial *#06# to find it).");
      }
      if (digitsOnly(form.eid).length !== 32) {
        return setError("Please enter the correct 32-digit EID of your phone (dial *#06# or check Settings → About).");
      }
      if (digitsOnly(form.areaCode).length !== 3) {
        return setError("Please enter a 3-digit area code for your new number (for example 503).");
      }
      if (digitsOnly(form.zipCode).length !== 5) {
        return setError("Please enter a 5-digit ZIP code.");
      }
      if (digitsOnly(form.whatsapp).length < 7) {
        return setError("Please enter your WhatsApp number so we can reach you about the order.");
      }
      if (!agree) {
        return setError("Please confirm that your phone supports eSIM — activation is not possible on a phone without eSIM support.");
      }
      order = {
        productId: product.id,
        kind: "activation",
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        imei: digitsOnly(form.imei),
        eid: digitsOnly(form.eid),
        areaCode: digitsOnly(form.areaCode),
        zipCode: digitsOnly(form.zipCode),
        whatsapp: form.whatsapp.trim(),
      };
    }

    setError(null);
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
          eSIM Activation &amp; Renewal
        </Chip>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Activate or renew your eSIM
        </h1>
        <p className="mt-2 max-w-md text-[15px] font-medium leading-relaxed text-[#dbeafe]">
          New activation needs your phone&apos;s IMEI and EID. Renewal only needs your number —
          then confirm the order on the checkout page.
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

      {/* Carrier brand banners */}
      <section className="mt-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {BRANDS.map((b) => (
            <div
              key={b.name}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${b.gradient} px-4 py-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg`}
            >
              <div className="absolute -right-4 -top-6 h-16 w-16 rounded-full bg-white/15" aria-hidden="true" />
              <p className="relative text-base font-extrabold tracking-tight text-white">{b.name}</p>
              <p className="relative mt-0.5 text-[11px] font-bold uppercase tracking-wider text-white/75">{b.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Choose your eSIM" icon={Smartphone}>
            <select className={inputClass} value={form.productId} onChange={set("productId")}>
              <optgroup label="New activation">
                {ESIM_PRODUCTS.filter((p) => !p.renewal).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatBDT(p.price)}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Renewal (1 more month)">
                {ESIM_PRODUCTS.filter((p) => p.renewal).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatBDT(p.price)}
                  </option>
                ))}
              </optgroup>
            </select>
          </Field>

          {isRenewal ? (
            <>
              <Field label="Your number" icon={Phone} hint="The eSIM number you want to renew for 1 more month.">
                <input
                  className={inputClass}
                  type="tel"
                  placeholder="Your current eSIM number"
                  value={form.number}
                  onChange={set("number")}
                  autoComplete="tel"
                />
              </Field>
              <Field label="PIN (optional)" icon={KeyRound}>
                <input
                  className={inputClass}
                  inputMode="numeric"
                  placeholder="Account PIN, if you have one"
                  value={form.pin}
                  onChange={set("pin")}
                />
              </Field>
              <Field label="Email (optional)" icon={Mail}>
                <input
                  className={inputClass}
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={set("email")}
                  autoComplete="email"
                />
              </Field>
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" icon={User}>
                  <input
                    className={inputClass}
                    placeholder="First name"
                    value={form.firstName}
                    onChange={set("firstName")}
                    autoComplete="given-name"
                  />
                </Field>
                <Field label="Last name" icon={User}>
                  <input
                    className={inputClass}
                    placeholder="Last name"
                    value={form.lastName}
                    onChange={set("lastName")}
                    autoComplete="family-name"
                  />
                </Field>
              </div>

              <Field label="IMEI" icon={Hash} hint="Dial *#06# on your phone to see the IMEI (15 digits).">
                <input
                  className={inputClass}
                  inputMode="numeric"
                  placeholder="15-digit IMEI"
                  value={form.imei}
                  onChange={set("imei")}
                />
              </Field>

              <Field label="EID" icon={Barcode} hint="The 32-digit EID is shown with the IMEI (*#06#) or in Settings → About.">
                <input
                  className={inputClass}
                  inputMode="numeric"
                  placeholder="32-digit EID"
                  value={form.eid}
                  onChange={set("eid")}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Area code" icon={Phone} hint="For your new number, e.g. 503.">
                  <input
                    className={inputClass}
                    inputMode="numeric"
                    placeholder="503"
                    value={form.areaCode}
                    onChange={set("areaCode")}
                  />
                </Field>
                <Field label="ZIP code" icon={MapPin}>
                  <input
                    className={inputClass}
                    inputMode="numeric"
                    placeholder="5-digit ZIP code"
                    value={form.zipCode}
                    onChange={set("zipCode")}
                    autoComplete="postal-code"
                  />
                </Field>
              </div>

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

              <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#f2f7fe] px-4 py-3.5 ring-1 ring-[#d7e6f8] transition hover:bg-[#e9f2fd] dark:bg-[#0a2038] dark:ring-[#1d4066] dark:hover:bg-[#0e2a4a]">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#0b6ae0]"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />
                <span className="text-sm font-bold leading-snug text-[#33567d] dark:text-[#cfe4fb]">
                  I agree that my phone supports eSIM. I understand activation is not possible on a
                  phone without eSIM support.
                </span>
              </label>
            </>
          )}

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
