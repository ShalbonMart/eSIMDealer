import type { Route } from "./+types/inbox";
import { TempMailApp } from "~/components/tempmail";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Your Inbox — eSIMDealer.net Temporary Email" },
    { name: "robots", content: "noindex" },
  ];
}

/**
 * Private inbox link: /i/:token — the token is the address local part
 * itself (mail is stored server-side keyed by full address, so the link
 * opens the same @esimdealer.net inbox on any browser/device):
 *   /i/jamessmith4821  →  jamessmith4821@esimdealer.net
 * TempMailApp parses the param with parseRouteParam (app/lib/tempmail.ts).
 * Invalid params fall back to a fresh random address.
 */
export default function InboxPage({ params }: Route.ComponentProps) {
  return <TempMailApp routeName={params.token} />;
}
