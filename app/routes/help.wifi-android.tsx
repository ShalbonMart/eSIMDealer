import type { Route } from "./+types/help.wifi-android";
import { Checklist, TopicShell, WifiCard, useHelp } from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Wi-Fi Calling on Android — eSIMDealer.net Help" }];
}

export default function HelpWifiAndroidPage() {
  const { c } = useHelp();
  return (
    <TopicShell slug="wifi-android">
      <p className="mt-5 max-w-3xl text-[15px] font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
        {c.wifiIntro}
      </p>
      <WifiCard c={c} platform="android" />
      <Checklist c={c} />
    </TopicShell>
  );
}
