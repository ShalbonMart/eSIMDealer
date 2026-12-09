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
  {
    id: "tmobile-http-ip",
    name: "T-Mobile HTTP Mega Bump IP",
    detail: "HTTP IP · 1 month · Mega Bump · Best IP, no ban issue",
    price: 2250,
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

export function whatsappOrderLink(product: ShopProduct): string {
  const text = `Hello! I want to buy: ${product.name} (${formatBDT(product.price)}) — from eSIMDealer.net`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
