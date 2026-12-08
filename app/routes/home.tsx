import type { Route } from "./+types/home";
import { TempMailApp } from "~/components/tempmail";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "eSIMDealer.net — Free Temporary Email Service" },
    {
      name: "description",
      content:
        "Free temporary email on @esimdealer.net. Instant disposable inbox for sign-ups and verification codes — no sign-up, secure & private, auto-deletes in 7 days.",
    },
  ];
}

export default function HomePage() {
  return <TempMailApp />;
}
