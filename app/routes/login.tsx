import type { Route } from "./+types/login";
import { AuthForm } from "~/components/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Log In — eSIMDealer.net" },
    { name: "robots", content: "noindex" },
  ];
}

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
