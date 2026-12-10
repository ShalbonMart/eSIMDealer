/**
 * eSIMDealer.net shop catalog (v22) — the products the owner sells
 * alongside the free tempmail service. Ordering is by WhatsApp, the
 * same flow as his MamunEsim store: tap a product, the chat opens
 * with the order text prefilled.
 */
export interface ShopProduct {
  id: string;
  name: string;
  detail: string;
  /** Price in BDT. */
  price: number;
  tag?: string;
  /** Renewal products use the short renewal form on the Activation page. */
  renewal?: boolean;
}

/** The owner's business WhatsApp (same number as MamunEsim). */
export const WHATSAPP_NUMBER = "8801337407497";

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: "tmobile-esim-5gb",
    name: "T-Mobile E-SIM",
    detail: "5GB data · Unlimited text & calls · 1 month",
    price: 5000,
    tag: "Best Seller",
  },
  {
    id: "att-esim-5gb",
    name: "AT&T 5GB E-SIM",
    detail: "5GB data · Unlimited text & calls · 1 month",
    price: 5000,
  },
  // TEMPORARILY REMOVED 2026-12-10 (owner request, for the Paddle
  // application review — IP/proxy-type product). Restore by uncommenting.
  // {
  //   id: "tmobile-http-ip",
  //   name: "T-Mobile HTTP Mega Bump IP",
  //   detail: "HTTP IP · 1 month · Mega Bump · Best IP, no ban issue",
  //   price: 2250,
  // },
  {
    id: "lycamobile-esim",
    name: "Lycamobile USA E-SIM",
    detail: "USA eSIM · New activation · QR delivery by email",
    price: 2000,
  },
  {
    id: "utel-qr-esim",
    name: "Utel QR E-SIM",
    detail: "QR eSIM · New activation · Delivery by email",
    price: 2500,
  },
  {
    id: "wireless-esim",
    name: "Wireless E-SIM",
    detail: "USA eSIM · New activation · QR delivery by email",
    price: 2500,
  },
  {
    id: "genmobile-esim",
    name: "Gen Mobile E-SIM",
    detail: "USA eSIM · New activation · QR delivery by email",
    price: 3000,
  },
  {
    id: "tmobile-renew",
    name: "T-Mobile Renew",
    detail: "Renewal · 1 more month · Same number",
    price: 5000,
    renewal: true,
  },
  {
    id: "att-renew",
    name: "AT&T Renew",
    detail: "Renewal · 1 more month · Same number",
    price: 5000,
    renewal: true,
  },
  {
    id: "lycamobile-renew",
    name: "Lycamobile Renew",
    detail: "Renewal · 1 more month · Same number",
    price: 2600,
    renewal: true,
  },
  {
    id: "mega-btc-eth",
    name: "Mega BTC / Ethereum Payment",
    detail: "Special access · BTC / Ethereum payment",
    price: 3500,
  },
];

export function formatBDT(price: number): string {
  return `৳${price.toLocaleString("en-US")}`;
}

/** Approximate BDT per 1 USD, for the dual BDT/USD price display. */
export const USD_RATE = 120;

export function formatUSD(priceBDT: number): string {
  return `≈ $${(priceBDT / USD_RATE).toFixed(2)}`;
}

export function whatsappOrderLink(product: ShopProduct): string {
  const text = `Hello! I want to buy: ${product.name} (${formatBDT(product.price)}) — from eSIMDealer.net`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
