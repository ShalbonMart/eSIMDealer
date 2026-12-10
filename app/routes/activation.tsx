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

/** Carrier brand for the animated strip banner (follows the selected product). */
const BRAND_BY_PRODUCT: Record<string, { name: string; stops: [string, string, string] }> = {
  "tmobile-esim-5gb": { name: "T-Mobile", stops: ["#f43f8e", "#e20074", "#a50057"] },
  "tmobile-renew": { name: "T-Mobile", stops: ["#f43f8e", "#e20074", "#a50057"] },
  "att-esim-5gb": { name: "AT&T", stops: ["#38b6e3", "#0096d6", "#00579b"] },
  "att-renew": { name: "AT&T", stops: ["#38b6e3", "#0096d6", "#00579b"] },
  "lycamobile-esim": { name: "Lycamobile", stops: ["#f0564a", "#d92323", "#8f1212"] },
  "lycamobile-renew": { name: "Lycamobile", stops: ["#f0564a", "#d92323", "#8f1212"] },
  "utel-qr-esim": { name: "Utel", stops: ["#2dd4bf", "#0d9488", "#065f46"] },
  "wireless-esim": { name: "Wireless", stops: ["#818cf8", "#6366f1", "#3730a3"] },
  "genmobile-esim": { name: "Gen Mobile", stops: ["#fda040", "#f97316", "#c2410c"] },
};

/** Keyframes for the "live video" feel of the carrier banner. */
const BANNER_CSS = `
@keyframes ab-pan { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
@keyframes ab-float { 0%, 100% { transform: translateY(0) translateX(0); } 50% { transform: translateY(-14px) translateX(10px); } }
@keyframes ab-float2 { 0%, 100% { transform: translateY(0) translateX(0); } 50% { transform: translateY(12px) translateX(-12px); } }
@keyframes ab-shine { 0% { transform: translateX(-130%) skewX(-18deg); } 55%, 100% { transform: translateX(240%) skewX(-18deg); } }
@keyframes ab-in { from { opacity: 0; transform: translateY(8px) scale(0.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
`;

function CarrierBanner({ productId }: { productId: string }) {
  const product = ESIM_PRODUCTS.find((p) => p.id === productId);
  const brand = BRAND_BY_PRODUCT[productId];
  if (!product || !brand) return null;
  const [a, b, c] = brand.stops;
  return (
    <div
      key={productId}
      className="relative overflow-hidden rounded-2xl shadow-lg"
      style={{
        backgroundImage: `linear-gradient(115deg, ${a}, ${b}, ${c}, ${b}, ${a})`,
        backgroundSize: "220% 220%",
        animation: "ab-pan 9s ease-in-out infinite, ab-in 0.45s ease both",
      }}
    >
      <div className="pointer-events-none absolute -right-6 -top-10 h-32 w-32 rounded-full bg-white/15" style={{ animation: "ab-float 7s ease-in-out infinite" }} aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-white/10" style={{ animation: "ab-float2 9s ease-in-out infinite" }} aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" style={{ animation: "ab-shine 3.8s ease-in-out infinite" }} aria-hidden="true" />
      <div className="relative flex items-center justify-between gap-4 px-5 py-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/75">
            {product.renewal ? "Renewal · 1 more month" : "New activation"}
          </p>
          <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-white">{brand.name}</p>
          <p className="text-[13px] font-semibold text-white/85">{product.name}</p>
        </div>
        <div className="shrink-0 rounded-2xl bg-white/15 px-4 py-2.5 text-right ring-1 ring-white/30 backdrop-blur-sm">
          <p className="text-lg font-extrabold leading-none text-white">{formatBDT(product.price)}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/75">BDT</p>
        </div>
      </div>
    </div>
  );
}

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
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return setError("Please enter a valid email address.");
      }
      order = {
        productId: product.id,
        kind: "renewal",
        number: form.number.trim(),
        pin: form.pin.trim() || undefined,
        email: form.email.trim(),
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
      <style>{BANNER_CSS}</style>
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

          <CarrierBanner productId={form.productId} />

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
              <Field label="Email" icon={Mail}>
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
