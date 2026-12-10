import type { Route } from "./+types/privacy";
import { PolicyPage } from "~/components/policy";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Privacy Policy — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Privacy Policy for eSIMDealer.net: what data the temporary email service and eSIM shop collect, how it is used, and your rights.",
    },
  ];
}

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      intro="How eSIMDealer.net handles your information."
      sections={[
        {
          heading: "1. What we collect",
          paragraphs: [
            "Temporary email: when mail arrives at an address on this site, we store the message (sender, subject, body and attachments) so that it can be displayed in that address's inbox.",
            "Accounts: if you register, we store your email address and a securely hashed password, plus the temporary addresses you save to your account.",
            "Shop orders: if you buy an eSIM, we collect the contact and order details needed to deliver it — your name, email address, and payment confirmation. Payments are processed by our payment providers; we do not store your full card details.",
          ],
        },
        {
          heading: "2. How we use it",
          paragraphs: [
            "We use this information only to run the service: showing your inbox, delivering your orders, providing support, and preventing abuse of the service.",
          ],
        },
        {
          heading: "3. Cookies",
          paragraphs: [
            "We use essential cookies to keep you signed in and to remember your current email address on your device. We do not use advertising trackers.",
          ],
        },
        {
          heading: "4. Sharing",
          paragraphs: [
            "We do not sell your personal information. We share data only with the payment processors needed to complete a purchase you make, and where we are required to do so by law.",
          ],
        },
        {
          heading: "5. Retention and deletion",
          paragraphs: [
            "Temporary mail stays in the inbox until you delete it. You can delete individual messages at any time. If you want your account and saved addresses removed, contact us and we will delete them.",
          ],
        },
        {
          heading: "6. Your rights",
          paragraphs: [
            "You may ask us what personal information we hold about you, and ask for it to be corrected or deleted. Contact us at support@esimdealer.net.",
          ],
        },
        {
          heading: "7. Contact",
          paragraphs: [
            "Privacy questions: support@esimdealer.net or WhatsApp +880 1337-407497. eSIMDealer.net is operated by Shalbon Mart, Dhaka, Bangladesh.",
          ],
        },
      ]}
    />
  );
}
