import type { Route } from "./+types/help.samsung";
import { EidNote, StepCards, TopicShell, useHelp } from "~/lib/help-shared";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Add eSIM on Samsung — eSIMDealer.net Help" }];
}

export default function HelpSamsungPage() {
  const { c } = useHelp();
  return (
    <TopicShell slug="samsung">
      <StepCards steps={c.samsungSteps} platform="samsung" />
      <p className="mt-5 rounded-2xl bg-[#fff7e8] px-5 py-4 text-sm font-semibold leading-relaxed text-[#8a5a12] ring-1 ring-[#f3dfae] dark:bg-[#33270e] dark:text-[#f3d9a4] dark:ring-[#5c4718]">
        {c.samsungNote}
      </p>
      <EidNote c={c} />
    </TopicShell>
  );
}
