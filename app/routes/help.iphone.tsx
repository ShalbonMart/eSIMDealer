import type { Route } from "./+types/help.iphone";
import { EidNote, StepCards, TopicShell, useHelp } from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Add eSIM on iPhone — eSIMDealer.net Help" }];
}

export default function HelpIphonePage() {
  const { c } = useHelp();
  return (
    <TopicShell slug="iphone">
      <StepCards steps={c.iphoneSteps} platform="ios" />
      <EidNote c={c} />
    </TopicShell>
  );
}
