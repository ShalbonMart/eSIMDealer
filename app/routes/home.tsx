import { data, redirect } from "react-router";
import type { Route } from "./+types/home";
import { FaqSection, HomeSections } from "~/components/home-sections";
import { TempMailApp } from "~/components/tempmail";
import { resolveInitialLocalPart } from "~/lib/current-address";

/**
 * Restore the visitor's current address from the `esd_current_address`
 * cookie (server-side, so SSR + hydration agree and a refresh keeps the
 * SAME address). First visit: generate one and Set-Cookie it.
 */
export async function loader({ request }: Route.LoaderArgs) {
  const host = new URL(request.url).hostname;
  const sub: Record<string, string> = {
    "proxy.": "/proxy", "activation.": "/activation", "shop.": "/shop",
    "blog.": "/blog", "help.": "/help", "mail.": "/",
  };
  for (const [prefix, path] of Object.entries(sub)) {
    if (host.startsWith(prefix) && path !== "/") throw redirect(path);
  }
  const { localPart, setCookie } = resolveInitialLocalPart(request);
  if (setCookie) {
    return data({ initialLocalPart: localPart }, { headers: { "Set-Cookie": setCookie } });
  }
  return { initialLocalPart: localPart };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "eSIMDealer.net — Free Temporary Email Service" },
    {
      name: "description",
      content:
        "Free temporary email on @esimdealer.net. Instant disposable inbox for sign-ups and verification codes — no sign-up, secure & private, mail stays until you delete it.",
    },
  ];
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <TempMailApp initialLocalPart={loaderData?.initialLocalPart} />
      {/* Below-dashboard sections (v6): how-it-works + inbox-ready */}
      <HomeSections />
      <FaqSection />
    </>
  );
}
