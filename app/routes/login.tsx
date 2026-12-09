import type { Route } from "./+types/login";
import { AuthForm } from "~/components/auth";
import { workerEnvContext } from "~/lib/cloudflare-env";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Log In — eSIMDealer.net" },
    { name: "robots", content: "noindex" },
  ];
}

/** The Google button renders only when Google sign-in is configured. */
export async function loader({ context }: Route.LoaderArgs) {
  const env = context.get(workerEnvContext);
  return { googleEnabled: Boolean(env?.GOOGLE_CLIENT_ID) };
}

export default function LoginPage({ loaderData }: Route.ComponentProps) {
  return <AuthForm mode="login" googleEnabled={loaderData?.googleEnabled} />;
}
