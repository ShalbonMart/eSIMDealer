import type { Route } from "./+types/shop";
import { Button, Card, Chip } from "@heroui/react";
import {
  Bitcoin, Check, Globe, MessageCircle, QrCode, RefreshCw, ShieldCheck, Signal, Wifi, Zap, type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";
import { SHOP_PRODUCTS, formatBDT, formatUSD, whatsappOrderLink, type ShopProduct } from "~/lib/products";
import { useLang } from "~/lib/i18n";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Shop — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Buy T-Mobile, AT&T, Lycamobile, Utel, Wireless and Gen Mobile eSIM plans — order on WhatsApp, fast delivery by email.",
    },
  ];
}

/** Per-product artwork: brand-flavoured gradient band + icon. */
const VISUALS: Record<string, { gradient: string; icon: LucideIcon }> = {
  "tmobile-esim-5gb": { gradient: "from-[#f43f8e] via-[#e20074] to-[#a50057]", icon: Signal },
  "att-esim-5gb": { gradient: "from-[#38b6e3] via-[#0096d6] to-[#00579b]", icon: Signal },
  "tmobile-http-ip": { gradient: "from-[#8b7cf6] via-[#6d4ae0] to-[#4527a0]", icon: Globe },
  "lycamobile-esim": { gradient: "from-[#f0564a] via-[#d92323] to-[#8f1212]", icon: Signal },
  "utel-qr-esim": { gradient: "from-[#2dd4bf] via-[#0d9488] to-[#065f46]", icon: QrCode },
  "wireless-esim": { gradient: "from-[#818cf8] via-[#6366f1] to-[#3730a3]", icon: Wifi },
  "genmobile-esim": { gradient: "from-[#fda040] via-[#f97316] to-[#c2410c]", icon: Signal },
  "tmobile-renew": { gradient: "from-[#f43f8e] via-[#e20074] to-[#a50057]", icon: RefreshCw },
  "att-renew": { gradient: "from-[#38b6e3] via-[#0096d6] to-[#00579b]", icon: RefreshCw },
  "lycamobile-renew": { gradient: "from-[#f0564a] via-[#d92323] to-[#8f1212]", icon: RefreshCw },
  "mega-btc-eth": { gradient: "from-[#f5b93f] via-[#f7931a] to-[#c2570b]", icon: Bitcoin },
};

/** Decorative eSIM card illustration for the hero banner (pure SVG). */
function EsimArtwork() {
  return (
    <svg
      viewBox="0 0 300 210"
      role="img"
      aria-label="eSIM card"
      className="h-auto w-full max-w-[300px] drop-shadow-2xl"
    >
      <defs>
        <linearGradient id="esd-sim-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <g transform="rotate(-6 150 105)">
        <rect x="35" y="25" width="230" height="160" rx="20" fill="url(#esd-sim-body)" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
        <rect x="58" y="52" width="52" height="40" rx="8" fill="#ffd34d" />
        <path d="M58 72h52M84 52v40M71 52v14M97 52v14M71 78v14M97 78v14" stroke="#c2570b" strokeWidth="2" fill="none" />
        <text x="58" y="128" fontFamily="Arial, sans-serif" fontSize="21" fontWeight="800" fill="#ffffff">eSIM</text>
        <text x="58" y="152" fontFamily="Arial, sans-serif" fontSize="12.5" fontWeight="600" fill="#dbeafe">5GB · Unlimited Calls &amp; Texts</text>
        <g stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M205 128a16 16 0 0 1 22 0" opacity="0.55" />
          <path d="M198 142a26 26 0 0 1 36 0" opacity="0.8" />
          <path d="M191 156a37 37 0 0 1 50 0" />
        </g>
        <circle cx="216" cy="166" r="4.5" fill="#ffffff" />
      </g>
    </svg>
  );
}

function ProductCard({ product }: { product: ShopProduct }) {
  const { t } = useLang();
  const visual = VISUALS[product.id] ?? VISUALS["tmobile-esim-5gb"];
  const Icon = visual.icon;
  const features = product.detail.split("·").map((f) => f.trim()).filter(Boolean);

  return (
    <Card className="overflow-hidden rounded-[1.75rem] bg-white/95 shadow-xl shadow-blue-900/5 ring-1 ring-white transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/10 dark:bg-[#0c2542] dark:ring-[#1d4066]">
      {/* Brand band */}
      <div className={`relative h-36 bg-gradient-to-br ${visual.gradient}`}>
        <span className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/15" />
        <span className="absolute -bottom-14 left-1/3 h-32 w-32 rounded-full bg-black/10" />
        <span className="absolute left-5 top-5 grid h-14 w-14 place-items-center rounded-2xl bg-white/20 shadow-lg ring-1 ring-white/40 backdrop-blur-sm">
          <Icon className="h-7 w-7 text-white" />
        </span>
        {product.tag && (
          <Chip
            size="sm"
            className="absolute right-4 top-4 bg-white font-extrabold uppercase tracking-wide text-[#12963c] shadow-md"
          >
            <Zap className="mr-1 inline h-3 w-3" />
            {product.tag}
          </Chip>
        )}
        <span className="absolute bottom-4 left-5 text-[13px] font-bold uppercase tracking-[0.18em] text-white/85">
          eSIMDealer.net
        </span>
      </div>

      <Card.Header className="px-6 pt-5">
        <Card.Title className="text-xl font-extrabold leading-snug text-[#0a2a52] dark:text-white">
          {product.name}
        </Card.Title>
      </Card.Header>

      <Card.Content className="px-6">
        <ul className="space-y-1.5">
          {features.map((feature) => (
            <li
              key={feature}
              className="flex items-center gap-2 text-sm font-medium text-[#33567d] dark:text-[#cfe4fb]"
            >
              <span className="grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-[#eafaf0] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]">
                <Check className="h-3 w-3 text-[#16a34a]" />
              </span>
              {feature}
            </li>
          ))}
        </ul>
        <p className="mt-5 flex flex-wrap items-end gap-x-2 gap-y-0.5">
          <span className="text-[32px] font-extrabold leading-none text-[#0b6ae0] dark:text-[#5ea9fb]">
            {formatBDT(product.price)}
          </span>
          <span className="pb-0.5 text-xs font-bold text-[#5b7292] dark:text-[#9db8d4]">BDT</span>
          <span className="pb-0.5 text-sm font-bold text-[#16a34a] dark:text-[#4ade80]">
            {formatUSD(product.price)} USD
          </span>
        </p>
      </Card.Content>

      <Card.Footer className="flex-col gap-2 px-6 pb-6 pt-4">
        <Button
          fullWidth
          size="lg"
          onPress={() => window.open(whatsappOrderLink(product), "_blank", "noopener")}
          className="min-h-12 rounded-full bg-gradient-to-b from-[#2bcf5f] to-[#16a34a] text-base font-bold text-white shadow-lg shadow-green-500/30 transition hover:brightness-105"
        >
          <MessageCircle className="h-5 w-5" /> {t("shop.order")}
        </Button>
        <span className="text-[11px] font-semibold text-[#5b7292] dark:text-[#9db8d4]">
          {t("shop.fastReply")}
        </span>
      </Card.Footer>
    </Card>
  );
}

export default function ShopPage() {
  const { t } = useLang();
  return (
    <div className="pb-6 pt-4">
      {/* ── Hero banner ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2f8ff7] via-[#0b6ae0] to-[#084f9e] p-6 shadow-xl shadow-blue-900/20 sm:p-10">
        <span className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-[#16a34a]/20" />
        <div className="relative flex flex-col items-start gap-8 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <Chip className="bg-white/15 font-bold text-white ring-1 ring-white/35 backdrop-blur-sm">
              {t("shop.chip")}
            </Chip>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {t("shop.title")}
            </h1>
            <p className="mt-3 max-w-md text-[15px] font-medium leading-relaxed text-[#dbeafe]">
              {t("shop.sub")}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25">
                <Zap className="h-3.5 w-3.5" /> {t("shop.instant")}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25">
                <ShieldCheck className="h-3.5 w-3.5" /> {t("shop.trusted")}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25">
                <MessageCircle className="h-3.5 w-3.5" /> {t("shop.whatsappSupport")}
              </span>
            </div>
          </div>
          <div className="mx-auto w-56 shrink-0 sm:mx-0 sm:w-64">
            <EsimArtwork />
          </div>
        </div>
      </section>

      {/* ── Products ────────────────────────────────────────────── */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {SHOP_PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <p className="mt-6 rounded-[1.75rem] bg-white/95 px-5 py-4 text-sm font-semibold text-[#33567d] shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:text-[#cfe4fb] dark:ring-[#1d4066]">
        {t("shop.notePre")}{" "}
        <Link to="/" className="font-bold text-[#0b6ae0] underline dark:text-[#5ea9fb]">
          {t("shop.noteLink")}
        </Link>{" "}
        {t("shop.notePost")}
      </p>
    </div>
  );
}
