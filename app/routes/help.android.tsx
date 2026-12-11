import type { Route } from "./+types/help.android";
import { EidNote, StepCards, TopicShell, useHelp } from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Add eSIM on Android — eSIMDealer.net Help" }];
}

export default function HelpAndroidPage() {
  const { c } = useHelp();
  return (
    <TopicShell slug="android">
      <StepCards steps={c.androidSteps} platform="android" />
      <EidNote c={c} />
    </TopicShell>
  );
}
