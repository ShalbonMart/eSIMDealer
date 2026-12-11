import type { Route } from "./+types/help.troubleshooting";
import {
  Checklist,
  GuidesAndProblems,
  SectionTitle,
  TopicShell,
  useHelp,
} from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [{ title: "eSIM Problems & Fixes — eSIMDealer.net Help" }];
}

export default function HelpTroubleshootingPage() {
  const { c } = useHelp();
  return (
    <TopicShell slug="troubleshooting">
      <SectionTitle id="problems">{c.problemsTitle}</SectionTitle>
      <GuidesAndProblems c={c} />
      <Checklist c={c} />
    </TopicShell>
  );
}
