import type { Route } from "./+types/signup";
import { AuthForm } from "~/components/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Sign Up — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Create a free eSIMDealer.net account to save your temporary email addresses securely — only you can open their inboxes, on any device.",
    },
  ];
}

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
