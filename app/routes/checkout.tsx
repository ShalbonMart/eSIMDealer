import type { Route } from "./+types/checkout";
import * as React from "react";
import { Check, CreditCard, MessageCircle } from "lucide-react";
import { Link } from "react-router";
import { SHOP_PRODUCTS, formatBDT, formatUSD } from "~/lib/products";
import { useLang } from "~/lib/i18n";
import {
  ACTIVATION_ORDER_KEY, activationWhatsappLink, type ActivationOrder,
} from "~/lib/activation";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Checkout — eSIMDealer.net" },
    { name: "robots", content: "noindex" },
  ];
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-sm font-semibold text-[#7d93af] dark:text-[#7d9cbd]">{label}</span>
      <span className="text-right text-sm font-bold text-[#0a2a52] dark:text-white">{value}</span>
    </div>
  );
}

export default function CheckoutPage() {
  const { t } = useLang();
  const [order, setOrder] = React.useState<ActivationOrder | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ACTIVATION_ORDER_KEY);
      if (raw) setOrder(JSON.parse(raw) as ActivationOrder);
    } catch {
      /* ignore — empty state below */
    }
    setReady(true);
  }, []);

  const product = order ? SHOP_PRODUCTS.find((p) => p.id === order.productId) : undefined;

  if (!ready) {
    return <div className="mx-auto w-full max-w-2xl pb-10 pt-10 text-center text-sm font-semibold text-[#7d93af]">{t("co.loading")}</div>;
  }

  if (!order || !product) {
    return (
      <div className="mx-auto w-full max-w-2xl pb-10 pt-6">
        <section className="rounded-[1.75rem] bg-white/95 p-8 text-center shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">{t("co.noOrder")}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm font-medium text-[#5b7292] dark:text-[#9db8d4]">
            {t("co.noOrderSub")}
          </p>
          <Link
            to="/activation"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-6 text-sm font-bold text-white shadow-lg shadow-blue-500/30 transition hover:brightness-105"
          >
            {t("co.goActivation")}
          </Link>
        </section>
      </div>
    );
  }

  const features = product.detail.split("·").map((f) => f.trim()).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-2xl pb-10 pt-4">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">{t("co.title")}</h1>
      <p className="mt-1.5 text-sm font-medium text-[#5b7292] dark:text-[#9db8d4]">
        {t("co.sub")}
      </p>

      <section className="mt-5 rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#7d93af] dark:text-[#7d9cbd]">{t("co.summary")}</h2>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <p className="text-lg font-extrabold text-[#0a2a52] dark:text-white">{product.name}</p>
            <ul className="mt-1.5 space-y-1">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-1.5 text-sm font-medium text-[#5b7292] dark:text-[#9db8d4]">
                  <Check className="h-3.5 w-3.5 text-[#16a34a]" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xl font-extrabold text-[#0a2a52] dark:text-white">{formatBDT(product.price)}</p>
        </div>

        <div className="mt-4 divide-y divide-[#e3eefb] border-t border-[#e3eefb] dark:divide-[#1d4066] dark:border-[#1d4066]">
          {order.kind === "renewal" ? (
            <>
              <Row label={t("act.number")} value={order.number ?? ""} />
              {order.pin ? <Row label="PIN" value={order.pin} /> : null}
              {order.email ? <Row label={t("act.email")} value={order.email} /> : null}
            </>
          ) : (
            <>
              <Row label={t("act.firstName")} value={order.firstName ?? ""} />
              <Row label={t("act.lastName")} value={order.lastName ?? ""} />
              <Row label="IMEI" value={order.imei ?? ""} />
              <Row label="EID" value={order.eid ?? ""} />
              <Row label={t("act.areaCode")} value={order.areaCode ?? ""} />
              <Row label={t("act.zip")} value={order.zipCode ?? ""} />
              <Row label={t("act.whatsapp")} value={order.whatsapp ?? ""} />
              <Row label={t("co.esimSupport")} value={t("co.confirmed")} />
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#e3eefb] pt-4 dark:border-[#1d4066]">
          <span className="text-base font-extrabold text-[#0a2a52] dark:text-white">{t("co.total")}</span>
          <span className="text-right">
            <span className="block text-2xl font-extrabold text-[#0a2a52] dark:text-white">
              {formatBDT(product.price)} <span className="text-sm font-bold text-[#7d93af]">BDT</span>
            </span>
            <span className="block text-sm font-bold text-[#16a34a] dark:text-[#4ade80]">
              {formatUSD(product.price)} USD
            </span>
          </span>
        </div>
      </section>

      <section className="mt-5 rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#7d93af] dark:text-[#7d9cbd]">{t("co.payment")}</h2>
        <a
          href={activationWhatsappLink(order, product)}
          target="_blank"
          rel="noreferrer"
          className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#2bcf5f] to-[#16a34a] text-base font-bold text-white shadow-lg shadow-green-500/30 transition hover:brightness-105 active:scale-[0.99]"
        >
          <MessageCircle className="h-5 w-5" /> {t("co.confirm")}
        </a>
        <p className="mt-3 text-center text-xs font-medium leading-relaxed text-[#7d93af] dark:text-[#7d9cbd]">
          {order.kind === "renewal" ? t("co.payNoteRenewal") : t("co.payNoteActivation")}
        </p>
        <button
          onClick={async () => {
            const r = await fetch("/api/pay", { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ amountUSD: Math.round((product.price / 120) * 100) / 100, description: `${product.name} - ${order.whatsapp ?? ""} ${order.email ?? ""}`, email: order.email ?? "" }) });
            const d = await r.json().catch(() => ({}));
            if (d.invoiceUrl) window.location.href = d.invoiceUrl;
            else alert(d.error ?? "Crypto payment unavailable right now.");
          }}
          className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#f59e0b] to-[#d97706] text-base font-bold text-white shadow-lg shadow-amber-500/30 transition hover:brightness-105 active:scale-[0.99]"
        >
          <CreditCard className="h-5 w-5" /> Pay with Crypto (USDT/BTC)
        </button>
      </section>
    </div>
  );
}
