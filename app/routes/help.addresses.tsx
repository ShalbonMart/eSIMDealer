import type { Route } from "./+types/help.addresses";
import { AddressesSection, TopicShell, useHelp } from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Emergency / Wi-Fi Calling Addresses — eSIMDealer.net Help" }];
}

export default function HelpAddressesPage() {
  const { c } = useHelp();
  return (
    <TopicShell slug="addresses">
      <AddressesSection c={c} />
    </TopicShell>
  );
}
