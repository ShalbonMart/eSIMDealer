/**
 * eSIM activation orders (v29) — the Activation page collects
 * everything needed to activate an eSIM, then the Checkout page
 * confirms the order on WhatsApp (the owner's order inbox, same
 * number as the Shop). The order travels between the two pages via
 * sessionStorage; nothing is stored server-side.
 */
import { WHATSAPP_NUMBER, formatBDT, type ShopProduct } from "~/lib/products";

export interface ActivationOrder {
  productId: string;
  name: string;
  email: string;
  whatsapp: string;
  currentNumber?: string;
  device?: string;
  note?: string;
}

export const ACTIVATION_ORDER_KEY = "esd_activation_order";

export function activationWhatsappLink(order: ActivationOrder, product: ShopProduct): string {
  const lines = [
    "New eSIM Activation Order — eSIMDealer.net",
    `Product: ${product.name} (${formatBDT(product.price)})`,
    `Name: ${order.name}`,
    `Email (QR delivery): ${order.email}`,
    `WhatsApp: ${order.whatsapp}`,
  ];
  if (order.currentNumber) lines.push(`Current number: ${order.currentNumber}`);
  if (order.device) lines.push(`Device: ${order.device}`);
  if (order.note) lines.push(`Note: ${order.note}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}
