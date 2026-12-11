import type { Route } from "./+types/help.wifi-iphone";
import { Checklist, TopicShell, WifiCard, useHelp } from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Wi-Fi Calling on iPhone — eSIMDealer.net Help" }];
}

export default function HelpWifiIphonePage() {
  const { c } = useHelp();
  return (
    <TopicShell slug="wifi-iphone">
      <p className="mt-5 max-w-3xl text-[15px] font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
        {c.wifiIntro}
      </p>
      <WifiCard c={c} platform="ios" />
      <Checklist c={c} />
    </TopicShell>
  );
}
