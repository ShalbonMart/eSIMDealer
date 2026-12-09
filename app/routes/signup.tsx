import type { Route } from "./+types/signup";
import { AuthForm } from "~/components/auth";
import { workerEnvContext } from "~/lib/cloudflare-env";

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

/** The Google button renders only when Google sign-in is configured. */
export async function loader({ context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  return { googleEnabled: Boolean(env?.GOOGLE_CLIENT_ID) };
}

export default function SignupPage({ loaderData }: Route.ComponentProps) {
  return <AuthForm mode="signup" googleEnabled={loaderData?.googleEnabled} />;
}
