import type { Route } from "./+types/terms";
import { PolicyPage } from "~/components/policy";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Terms of Service — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Terms of Service for eSIMDealer.net: the free temporary email service and the prepaid eSIM shop, operated by Shalbon Mart.",
    },
  ];
}

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of Service"
      intro="The rules for using eSIMDealer.net — the temporary email service and the eSIM shop."
      sections={[
        {
          heading: "1. About us",
          paragraphs: [
            "eSIMDealer.net is operated by Shalbon Mart, a business registered in Dhaka, Bangladesh. The website offers two services: a free temporary email service, and an online shop selling prepaid mobile eSIM plans and activations. By using this website you agree to these terms.",
          ],
        },
        {
          heading: "2. Temporary email service",
          paragraphs: [
            "Temporary email addresses on this site are provided free of charge and on an \"as is\" basis. Any address can receive mail immediately. An address that is not claimed with a registered account can be read by anyone who knows the address, so do not use temporary addresses for sensitive or important accounts such as banking.",
            "You must not use the service for spam, fraud, phishing, or any unlawful purpose. We may block addresses or remove content that abuses the service. Mail is stored until you delete it, but we do not guarantee permanent storage or uninterrupted availability of the free service.",
          ],
        },
        {
          heading: "3. Shop products and orders",
          paragraphs: [
            "Our shop sells prepaid eSIM plans and activations for mobile carriers such as T-Mobile and AT&T. We are an independent reseller; the mobile network service itself is provided by the carrier under the carrier's own terms.",
            "Prices are shown on each product in the shop. An order is confirmed once we receive your payment and confirm the order with you. Please check your order details carefully before paying.",
          ],
        },
        {
          heading: "4. Delivery",
          paragraphs: [
            "All products are delivered digitally — no physical goods are shipped. After payment is confirmed, the eSIM QR code and activation details are sent to the email address you provide. Delivery is usually completed within a few hours, but carrier processing can occasionally take longer.",
          ],
        },
        {
          heading: "5. Your responsibilities",
          paragraphs: [
            "Before ordering, make sure your device is eSIM-compatible and carrier-unlocked, and that the email address you give us is correct and able to receive mail. Some carrier activations require a fresh email address that has not been used with that carrier before; if this applies, it is stated on the product or told to you at order time.",
          ],
        },
        {
          heading: "6. Refunds",
          paragraphs: [
            "Refunds are handled under our Refund Policy, which forms part of these terms.",
          ],
        },
        {
          heading: "7. Liability",
          paragraphs: [
            "We are responsible for delivering the product you ordered and for helping you if activation fails because of an error on our side or the carrier's side. We are not responsible for the carrier's network coverage, service quality, or changes to carrier plans after activation.",
          ],
        },
        {
          heading: "8. Changes and governing law",
          paragraphs: [
            "We may update these terms from time to time; the current version will always be posted on this page. These terms are governed by the laws of Bangladesh.",
          ],
        },
        {
          heading: "9. Contact",
          paragraphs: [
            "Questions about these terms: support@esimdealer.net or WhatsApp +880 1337-407497.",
          ],
        },
      ]}
    />
  );
}
