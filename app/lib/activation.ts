/**
 * eSIM activation + renewal orders (v29–v31) — the Activation page
 * collects everything needed to activate a new eSIM (name, IMEI,
 * EID, area + ZIP, WhatsApp) or to renew an existing one (number,
 * optional PIN, optional email). The Checkout page then confirms the
 * order on WhatsApp (the owner's order inbox, same number as the
 * Shop). The order travels between the two pages via sessionStorage;
 * nothing is stored server-side.
 */
import { WHATSAPP_NUMBER, formatBDT, type ShopProduct } from "~/lib/products";

export interface ActivationOrder {
  productId: string;
  kind: "activation" | "renewal";
  /* New activation fields */
  firstName?: string;
  lastName?: string;
  imei?: string;
  eid?: string;
  areaCode?: string;
  zipCode?: string;
  whatsapp?: string;
  /* Renewal fields */
  number?: string;
  pin?: string;
  email?: string;
}

export const ACTIVATION_ORDER_KEY = "esd_activation_order";

export function activationWhatsappLink(order: ActivationOrder, product: ShopProduct): string {
  const lines =
    order.kind === "renewal"
      ? [
          "New eSIM Renewal Order — eSIMDealer.net",
          `Product: ${product.name} (${formatBDT(product.price)})`,
          `Number: ${order.number ?? ""}`,
          ...(order.pin ? [`PIN: ${order.pin}`] : []),
          ...(order.email ? [`Email: ${order.email}`] : []),
        ]
      : [
          "New eSIM Activation Order — eSIMDealer.net",
          `Product: ${product.name} (${formatBDT(product.price)})`,
          `First name: ${order.firstName ?? ""}`,
          `Last name: ${order.lastName ?? ""}`,
          `IMEI: ${order.imei ?? ""}`,
          `EID: ${order.eid ?? ""}`,
          `Area code: ${order.areaCode ?? ""}`,
          `ZIP code: ${order.zipCode ?? ""}`,
          `WhatsApp: ${order.whatsapp ?? ""}`,
          "Customer confirmed: phone supports eSIM.",
        ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}
