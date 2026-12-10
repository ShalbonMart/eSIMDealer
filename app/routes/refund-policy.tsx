import type { Route } from "./+types/refund-policy";
import { PolicyPage } from "~/components/policy";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Refund Policy — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Refund Policy for the eSIMDealer.net shop: when you can get a refund for a prepaid eSIM, and how refunds are processed.",
    },
  ];
}

export default function RefundPolicyPage() {
  return (
    <PolicyPage
      title="Refund Policy"
      intro="How refunds work for prepaid eSIM purchases on eSIMDealer.net."
      sections={[
        {
          heading: "1. Digital products",
          paragraphs: [
            "All products in our shop are digital. Your eSIM is delivered by email as a QR code with activation details after your payment is confirmed. Nothing is shipped physically.",
          ],
        },
        {
          heading: "2. When you get a full refund",
          paragraphs: [
            "You will receive a full refund if we cannot deliver your eSIM, or if activation fails because of an error on our side or the carrier's side and we cannot fix it or provide a working replacement.",
            "Wrong or duplicate orders — for example, paying twice for the same order — are always refunded.",
          ],
        },
        {
          heading: "3. Replacement first",
          paragraphs: [
            "If something goes wrong with an activation, contact us first. In most cases we can fix the issue or replace the eSIM, which is faster for you than a refund.",
          ],
        },
        {
          heading: "4. When a refund is not available",
          paragraphs: [
            "Because an activated eSIM cannot be returned or reused, we cannot refund an order after the eSIM has been delivered and successfully activated. We also cannot refund if your device turns out to be incompatible with eSIM or carrier-locked — please check compatibility before ordering — or if the carrier suspends a line because of use that violates the carrier's terms.",
          ],
        },
        {
          heading: "5. How to request a refund",
          paragraphs: [
            "Message us on WhatsApp at +880 1337-407497 or email support@esimdealer.net within 7 days of your purchase, with your order details and the email address used for the order.",
          ],
        },
        {
          heading: "6. Refund timeline",
          paragraphs: [
            "Approved refunds are processed within 3–5 working days and returned to the original payment method used for the purchase.",
          ],
        },
      ]}
    />
  );
}
